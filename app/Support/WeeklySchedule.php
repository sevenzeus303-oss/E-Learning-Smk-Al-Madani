<?php

namespace App\Support;

use App\Models\Classroom;
use Illuminate\Support\Collection;

class WeeklySchedule
{
    /**
     * @var array<int, string>
     */
    public const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

    /**
     * Build the weekly timetable rows for a class group.
     *
     * @param  Collection<int, Classroom>  $classrooms
     * @return array<int, array{day: string, rows: array<int, array<string, mixed>>}>
     */
    public static function forClassrooms(Collection $classrooms): array
    {
        $slots = self::collectSlots($classrooms);

        return array_map(
            fn (string $day): array => [
                'day' => $day,
                'rows' => self::rowsForDay($day, $slots[$day] ?? []),
            ],
            self::DAYS,
        );
    }

    /**
     * @param  Collection<int, Classroom>  $classrooms
     * @return array<string, array<int, array{start: string, end: string, subject: string, teacher: string}>>
     */
    private static function collectSlots(Collection $classrooms): array
    {
        $slots = [];

        foreach ($classrooms as $classroom) {
            $classroomSlots = $classroom->schedule_slots ?? [];

            if ($classroomSlots === [] && $classroom->day_of_week) {
                $classroomSlots = [[
                    'day_of_week' => $classroom->day_of_week,
                    'start_time' => $classroom->start_time,
                    'end_time' => $classroom->end_time,
                ]];
            }

            foreach ($classroomSlots as $slot) {
                $day = self::normalizeDay($slot['day_of_week']);
                $start = self::normalizeTime($slot['start_time'] ?? null);
                $end = self::normalizeTime($slot['end_time'] ?? null);

                if ($day === null || $start === null || $end === null) {
                    continue;
                }

                $slots[$day][] = [
                    'start' => $start,
                    'end' => $end,
                    'subject' => $classroom->name,
                    'teacher' => $classroom->teacher->name,
                ];
            }
        }

        return $slots;
    }

    /**
     * @param  array<int, array{start: string, end: string, subject: string, teacher: string}>  $slots
     * @return array<int, array<string, mixed>>
     */
    private static function rowsForDay(string $day, array $slots): array
    {
        $rows = [];

        foreach (self::periods($day) as $period) {
            $fixedLabel = self::fixedLabel($day, $period['number']);

            if ($fixedLabel !== null) {
                $rows[] = [
                    'number' => $period['number'],
                    'time' => "{$period['start']} - {$period['end']}",
                    'subject' => $fixedLabel,
                    'teacher' => null,
                    'type' => $fixedLabel === 'ISTIRAHAT' ? 'break' : 'event',
                    'rowspan' => 1,
                ];

                continue;
            }

            $slot = self::findSlot($slots, $period['start']);

            if ($slot === null) {
                $rows[] = [
                    'number' => $period['number'],
                    'time' => "{$period['start']} - {$period['end']}",
                    'subject' => null,
                    'teacher' => null,
                    'type' => 'empty',
                    'rowspan' => 1,
                ];

                continue;
            }

            $rows[] = [
                'number' => $period['number'],
                'time' => "{$period['start']} - {$period['end']}",
                'subject' => $slot['subject'],
                'teacher' => $slot['teacher'],
                'type' => 'subject',
                'rowspan' => 1,
            ];
        }

        return self::mergeConsecutiveSubjects($rows);
    }

    /**
     * Merge consecutive periods that share the same subject and teacher so
     * the printed table resembles the school's spreadsheet timetable.
     *
     * @param  array<int, array<string, mixed>>  $rows
     * @return array<int, array<string, mixed>>
     */
    private static function mergeConsecutiveSubjects(array $rows): array
    {
        $count = count($rows);

        for ($index = 0; $index < $count; $index++) {
            if ($rows[$index]['type'] !== 'subject') {
                continue;
            }

            $next = $index + 1;

            while (
                $next < $count
                && $rows[$next]['type'] === 'subject'
                && $rows[$next]['subject'] === $rows[$index]['subject']
                && $rows[$next]['teacher'] === $rows[$index]['teacher']
            ) {
                $rows[$index]['rowspan']++;
                $rows[$next]['subject'] = null;
                $rows[$next]['teacher'] = null;
                $rows[$next]['rowspan'] = 0;
                $next++;
            }
        }

        return $rows;
    }

    /**
     * @param  array<int, array{start: string, end: string, subject: string, teacher: string}>  $slots
     * @return array{start: string, end: string, subject: string, teacher: string}|null
     */
    private static function findSlot(array $slots, string $periodStart): ?array
    {
        foreach ($slots as $slot) {
            if ($periodStart >= $slot['start'] && $periodStart < $slot['end']) {
                return $slot;
            }
        }

        return null;
    }

    /**
     * @return array<int, array{number: int, start: string, end: string}>
     */
    private static function periods(string $day): array
    {
        if ($day === 'Jumat') {
            return [
                ['number' => 1, 'start' => '06:45', 'end' => '07:00'],
                ['number' => 2, 'start' => '07:00', 'end' => '07:30'],
                ['number' => 3, 'start' => '07:30', 'end' => '08:00'],
                ['number' => 4, 'start' => '08:00', 'end' => '08:30'],
                ['number' => 5, 'start' => '08:30', 'end' => '09:00'],
                ['number' => 6, 'start' => '09:00', 'end' => '09:15'],
                ['number' => 7, 'start' => '09:15', 'end' => '09:45'],
                ['number' => 8, 'start' => '09:45', 'end' => '10:15'],
                ['number' => 9, 'start' => '10:15', 'end' => '10:45'],
                ['number' => 10, 'start' => '10:45', 'end' => '11:15'],
                ['number' => 11, 'start' => '11:15', 'end' => '11:45'],
                ['number' => 12, 'start' => '11:45', 'end' => '13:30'],
            ];
        }

        return [
            ['number' => 1, 'start' => '06:45', 'end' => '07:00'],
            ['number' => 2, 'start' => '07:00', 'end' => '07:40'],
            ['number' => 3, 'start' => '07:40', 'end' => '08:20'],
            ['number' => 4, 'start' => '08:20', 'end' => '09:00'],
            ['number' => 5, 'start' => '09:00', 'end' => '09:20'],
            ['number' => 6, 'start' => '09:20', 'end' => '10:00'],
            ['number' => 7, 'start' => '10:00', 'end' => '10:40'],
            ['number' => 8, 'start' => '10:40', 'end' => '11:20'],
            ['number' => 9, 'start' => '11:20', 'end' => '12:00'],
            ['number' => 10, 'start' => '12:00', 'end' => '12:20'],
            ['number' => 11, 'start' => '12:20', 'end' => '13:00'],
            ['number' => 12, 'start' => '13:00', 'end' => '13:40'],
            ['number' => 13, 'start' => '13:40', 'end' => '14:20'],
            ['number' => 14, 'start' => '14:20', 'end' => '15:00'],
        ];
    }

    private static function fixedLabel(string $day, int $number): ?string
    {
        if ($number === 1) {
            return 'MENGAJI';
        }

        if ($day === 'Senin' && $number === 2) {
            return 'UPACARA BENDERA';
        }

        if ($day === 'Jumat') {
            return match ($number) {
                2 => 'PEMBINAAN WALI KELAS',
                6 => 'ISTIRAHAT',
                12 => 'Muhadarah (Perempuan) & Shalat Jumat (Laki-laki)',
                default => null,
            };
        }

        return match ($number) {
            5, 10 => 'ISTIRAHAT',
            default => null,
        };
    }

    private static function normalizeDay(?string $day): ?string
    {
        if ($day === null) {
            return null;
        }

        $normalized = ucfirst(strtolower(trim($day)));

        return in_array($normalized, self::DAYS, true) ? $normalized : null;
    }

    private static function normalizeTime(?string $time): ?string
    {
        if ($time === null || trim($time) === '') {
            return null;
        }

        $normalized = str_replace('.', ':', trim($time));
        $parts = explode(':', $normalized);

        if (count($parts) < 2) {
            return null;
        }

        return sprintf('%02d:%02d', (int) $parts[0], (int) $parts[1]);
    }
}
