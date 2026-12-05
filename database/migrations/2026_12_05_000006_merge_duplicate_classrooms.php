<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const DAY_ORDER = [
        'Senin' => 1,
        'Selasa' => 2,
        'Rabu' => 3,
        'Kamis' => 4,
        'Jumat' => 5,
        'Sabtu' => 6,
        'Minggu' => 7,
    ];

    /**
     * Older imports created one classroom row per meeting slot, which made the
     * same subject appear several times for a class. Consolidate those rows
     * into one classroom with a schedule_slots array.
     */
    public function up(): void
    {
        $rows = DB::table('classrooms')->orderBy('id')->get();
        $groups = [];

        foreach ($rows as $row) {
            $key = implode('|', [
                $row->teacher_id,
                $row->class_code,
                $row->name,
                $row->course_code,
            ]);

            $groups[$key][] = $row;
        }

        foreach ($groups as $group) {
            if (count($group) === 1) {
                $this->backfillSingle($group[0]);

                continue;
            }

            $primary = array_shift($group);
            $slots = [];

            foreach ([$primary, ...$group] as $row) {
                foreach ($this->slotsFor($row) as $slot) {
                    $slotKey = $slot['day_of_week'].'|'.$slot['start_time'].'|'.$slot['end_time'];

                    if (! isset($slots[$slotKey])) {
                        $slots[$slotKey] = $slot;
                    }
                }
            }

            $slots = array_values($slots);
            usort($slots, fn (array $a, array $b) => [
                self::DAY_ORDER[$a['day_of_week']] ?? 99,
                $a['start_time'],
            ] <=> [
                self::DAY_ORDER[$b['day_of_week']] ?? 99,
                $b['start_time'],
            ]);

            $credits = array_sum(array_map(
                fn (stdClass $row) => (int) $row->credits,
                [$primary, ...$group],
            ));

            $firstSlot = $slots[0] ?? null;

            DB::table('classrooms')->where('id', $primary->id)->update([
                'credits' => $credits,
                'day_of_week' => $firstSlot['day_of_week'] ?? $primary->day_of_week,
                'start_time' => $firstSlot['start_time'] ?? $primary->start_time,
                'end_time' => $firstSlot['end_time'] ?? $primary->end_time,
                'schedule_slots' => $slots === [] ? null : json_encode($slots),
                'room' => $primary->class_code ? 'R. '.$primary->class_code : $primary->room,
                'updated_at' => now(),
            ]);

            foreach ($group as $duplicate) {
                $this->moveRelatedRecords($duplicate->id, $primary->id);
                DB::table('classrooms')->where('id', $duplicate->id)->delete();
            }
        }
    }

    public function down(): void
    {
        // Merging duplicate rows is destructive; the original split records
        // cannot be reconstructed reliably.
    }

    private function backfillSingle(stdClass $row): void
    {
        if ($row->schedule_slots !== null) {
            return;
        }

        $slots = $this->slotsFor($row);

        if ($slots === []) {
            return;
        }

        DB::table('classrooms')->where('id', $row->id)->update([
            'schedule_slots' => json_encode($slots),
        ]);
    }

    /**
     * @return array<int, array{day_of_week: string, start_time: string, end_time: string}>
     */
    private function slotsFor(stdClass $row): array
    {
        $slots = json_decode((string) ($row->schedule_slots ?? ''), true);

        if (is_array($slots) && $slots !== []) {
            return array_values(array_filter(array_map(
                fn ($slot) => is_array($slot)
                    && isset($slot['day_of_week'], $slot['start_time'], $slot['end_time'])
                        ? [
                            'day_of_week' => (string) $slot['day_of_week'],
                            'start_time' => (string) $slot['start_time'],
                            'end_time' => (string) $slot['end_time'],
                        ]
                        : null,
                $slots,
            )));
        }

        if ($row->day_of_week && $row->start_time && $row->end_time) {
            return [[
                'day_of_week' => (string) $row->day_of_week,
                'start_time' => (string) $row->start_time,
                'end_time' => (string) $row->end_time,
            ]];
        }

        return [];
    }

    private function moveRelatedRecords(int $fromId, int $toId): void
    {
        foreach (['attendance_sessions', 'assignments', 'quizzes', 'materials'] as $table) {
            if (DB::getSchemaBuilder()->hasTable($table)) {
                DB::table($table)->where('classroom_id', $fromId)->update(['classroom_id' => $toId]);
            }
        }

        $pivotRows = DB::table('classroom_student')->where('classroom_id', $fromId)->get();

        foreach ($pivotRows as $pivot) {
            DB::table('classroom_student')->insertOrIgnore([
                'classroom_id' => $toId,
                'student_id' => $pivot->student_id,
                'joined_at' => $pivot->joined_at,
                'created_at' => $pivot->created_at,
                'updated_at' => $pivot->updated_at,
            ]);
        }

        DB::table('classroom_student')->where('classroom_id', $fromId)->delete();
    }
};
