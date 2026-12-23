<?php

namespace Tests\Feature\ELearning;

use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\User;
use Database\Seeders\DemoSiti10RplSeeder;
use Database\Seeders\SchoolDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DemoSiti10RplSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_seeder_populates_barcode_attendance_for_bu_siti_and_10_rpl(): void
    {
        $this->seed([
            SchoolDataSeeder::class,
            DemoSiti10RplSeeder::class,
        ]);

        $siti = User::query()->where('email', 'siti@smkalmadani.sch.id')->firstOrFail();
        $adia = User::query()->where('identity_number', '261755')->firstOrFail();
        $ahmad = User::query()->where('identity_number', '261756')->firstOrFail();

        $this->assertSame(5, AttendanceSession::query()->where('class_code', '10-RPL')->count());
        $this->assertGreaterThanOrEqual(168, AttendanceRecord::query()->count());

        // Running a second time remains idempotent.
        $this->seed(DemoSiti10RplSeeder::class);
        $this->assertSame(5, AttendanceSession::query()->where('class_code', '10-RPL')->count());

        $todaySession = AttendanceSession::query()
            ->where('class_code', '10-RPL')
            ->where('is_open', true)
            ->firstOrFail();

        // Bu Siti scans Adia's NIS barcode (261755)
        $this->actingAs($siti)
            ->post(route('teacher.attendance.scan', $todaySession), [
                'nis' => $adia->identity_number,
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($ahmad)
            ->get(route('student.attendance.index'))
            ->assertOk();

        $this->actingAs($siti)
            ->get(route('teacher.attendance.index'))
            ->assertOk();
    }

    public function test_demo_seeder_populates_attendance_recap_for_every_class_group(): void
    {
        $this->seed([
            SchoolDataSeeder::class,
            DemoSiti10RplSeeder::class,
        ]);

        $classCodes = AttendanceSession::query()
            ->distinct()
            ->orderBy('class_code')
            ->pluck('class_code')
            ->all();

        $this->assertSame(
            ['10-RPL', '10-TKJ', '11-RPL', '11-TKJ', '12-RPL', '12-TKJ'],
            $classCodes,
        );

        foreach (['10-TKJ', '11-RPL', '11-TKJ', '12-RPL', '12-TKJ'] as $classCode) {
            $this->assertSame(
                5,
                AttendanceSession::query()->where('class_code', $classCode)->count(),
            );
        }

        $coordinator = User::query()
            ->where('email', 'wery.koordinator@smkalmadani.sch.id')
            ->firstOrFail();

        $semester = now()->month <= 6 ? 'genap' : 'ganjil';

        $this->actingAs($coordinator)
            ->get(route('teacher.attendance.recap', [
                'class_code' => 'all',
                'semester' => $semester,
                'year' => now()->year,
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/attendance/recap')
                ->where('selectedClassCode', 'all')
                ->has('rows', 162)
                ->where('rows', function ($rows): bool {
                    $hasYellow = collect($rows)->contains(
                        fn (array $row): bool => $row['totals']['absent'] >= 3
                            && $row['totals']['absent'] < 5,
                    );
                    $hasRed = collect($rows)->contains(
                        fn (array $row): bool => $row['totals']['absent'] >= 5,
                    );

                    return $hasYellow && $hasRed;
                }));
    }
}
