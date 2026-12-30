<?php

namespace App\Support;

use App\Models\Classroom;

class ScheduleConflictChecker
{
    /**
     * Validate time order and detect overlapping schedules for the same
     * teacher or class group.
     *
     * @param  array<int, array<string, mixed>>  $slots
     * @return array<int, string>
     */
    public static function check(
        array $slots,
        int $teacherId,
        ?string $classCode,
        ?int $ignoreClassroomId = null,
    ): array {
        $errors = [];
        $normalized = [];

        foreach ($slots as $slot) {
            $day = trim((string) ($slot['day_of_week'] ?? ''));
            $start = trim((string) ($slot['start_time'] ?? ''));
            $end = trim((string) ($slot['end_time'] ?? ''));

            if ($day === '' || $start === '' || $end === '') {
                continue;
            }

            if (! preg_match('/^\d{2}:\d{2}$/', $start) || ! preg_match('/^\d{2}:\d{2}$/', $end)) {
                continue;
            }

            if ($start >= $end) {
                $errors[] = "Jam selesai pada hari {$day} harus setelah jam mulai ({$start}-{$end}).";

                continue;
            }

            foreach ($normalized as $existing) {
                if (self::overlaps($day, $start, $end, $existing)) {
                    $errors[] = "Jadwal pada hari {$day} pukul {$start}-{$end} bertabrakan dengan slot lain pada mapel ini.";
                    break;
                }
            }

            $normalized[] = [
                'day_of_week' => $day,
                'start_time' => $start,
                'end_time' => $end,
            ];
        }

        if ($normalized === []) {
            return array_values(array_unique($errors));
        }

        $classCode = $classCode !== null && trim($classCode) !== '' ? trim($classCode) : null;

        $classrooms = Classroom::query()
            ->when($ignoreClassroomId !== null, fn ($query) => $query->where('id', '!=', $ignoreClassroomId))
            ->where(function ($query) use ($teacherId, $classCode): void {
                $query->where('teacher_id', $teacherId);

                if ($classCode !== null) {
                    $query->orWhere('class_code', $classCode);
                }
            })
            ->get();

        foreach ($classrooms as $classroom) {
            $existingSlots = self::slotsFor($classroom);

            foreach ($normalized as $slot) {
                foreach ($existingSlots as $existing) {
                    if (! self::overlaps($slot['day_of_week'], $slot['start_time'], $slot['end_time'], $existing)) {
                        continue;
                    }

                    $sameTeacher = $classroom->teacher_id === $teacherId;
                    $sameClass = $classCode !== null && $classroom->class_code === $classCode;

                    $reason = match (true) {
                        $sameTeacher && $sameClass => 'guru dan kelas yang sama',
                        $sameTeacher => 'guru yang sama',
                        default => 'kelas yang sama',
                    };

                    $classLabel = $classroom->class_code ? " ({$classroom->class_code})" : '';
                    $errors[] = "Jadwal bentrok dengan {$classroom->name}{$classLabel} pada hari {$slot['day_of_week']} pukul {$existing['start_time']}-{$existing['end_time']} ({$reason}).";
                }
            }
        }

        return array_values(array_unique($errors));
    }

    /**
     * @return array<int, array{day_of_week: string, start_time: string, end_time: string}>
     */
    private static function slotsFor(Classroom $classroom): array
    {
        $slots = $classroom->schedule_slots ?? [];

        if ($slots === [] && $classroom->day_of_week) {
            $slots = [[
                'day_of_week' => $classroom->day_of_week,
                'start_time' => (string) $classroom->start_time,
                'end_time' => (string) $classroom->end_time,
            ]];
        }

        return array_values(array_filter($slots, fn (array $slot): bool => filled($slot['day_of_week'] ?? null)
            && filled($slot['start_time'] ?? null)
            && filled($slot['end_time'] ?? null)));
    }

    /**
     * @param  array{day_of_week: string, start_time: string, end_time: string}  $existing
     */
    private static function overlaps(string $day, string $start, string $end, array $existing): bool
    {
        if (strtolower(trim($day)) !== strtolower(trim($existing['day_of_week']))) {
            return false;
        }

        return $start < $existing['end_time'] && $existing['start_time'] < $end;
    }
}
