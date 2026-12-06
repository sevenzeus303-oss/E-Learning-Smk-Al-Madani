<?php

namespace Tests\Feature\ELearning;

use App\Enums\AttendanceStatus;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;
use ZipArchive;

class AttendanceRecapTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_homeroom_teacher_can_view_semester_recap_and_download_excel(): void
    {
        $teacher = User::factory()->homeroomTeacher('10A')->create();
        $ahmad = User::factory()->student()->create(['name' => 'Ahmad']);
        $budi = User::factory()->student()->create(['name' => 'Budi']);

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Pemrograman Web',
            'class_code' => '10A',
            'code' => 'PWEB10A',
        ]);
        $classroom->students()->attach([$ahmad->id, $budi->id]);

        $january = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'class_code' => $classroom->class_code,
            'teacher_id' => $teacher->id,
            'title' => 'Pertemuan Januari',
            'session_date' => '2026-01-10',
            'is_open' => false,
        ]);
        $february = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'class_code' => $classroom->class_code,
            'teacher_id' => $teacher->id,
            'title' => 'Pertemuan Februari',
            'session_date' => '2026-02-10',
            'is_open' => false,
        ]);

        AttendanceRecord::create([
            'attendance_session_id' => $january->id,
            'student_id' => $ahmad->id,
            'status' => AttendanceStatus::Sick,
            'marked_by' => 'teacher',
            'checked_in_at' => now(),
        ]);
        AttendanceRecord::create([
            'attendance_session_id' => $february->id,
            'student_id' => $ahmad->id,
            'status' => AttendanceStatus::Excused,
            'marked_by' => 'teacher',
            'checked_in_at' => now(),
        ]);
        AttendanceRecord::create([
            'attendance_session_id' => $february->id,
            'student_id' => $budi->id,
            'status' => AttendanceStatus::Absent,
            'marked_by' => 'teacher',
            'checked_in_at' => now(),
        ]);
        // Present records must not be counted in the recap.
        AttendanceRecord::create([
            'attendance_session_id' => $january->id,
            'student_id' => $budi->id,
            'status' => AttendanceStatus::Present,
            'marked_by' => 'teacher',
            'checked_in_at' => now(),
        ]);

        $this->actingAs($teacher)
            ->get(route('teacher.attendance.recap', [
                'class_code' => $classroom->class_code,
                'semester' => 'genap',
                'year' => 2026,
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/attendance/recap')
                ->has('months', 6)
                ->where('months.0.label', 'JANUARI')
                ->where('months.5.label', 'JUNI')
                ->has('rows', 2)
                ->where('rows.0.student.name', 'Ahmad')
                ->where('rows.0.months.1.sick', 1)
                ->where('rows.0.months.2.excused', 1)
                ->where('rows.0.totals.sick', 1)
                ->where('rows.0.totals.excused', 1)
                ->where('rows.0.totals.absent', 0)
                ->where('rows.1.student.name', 'Budi')
                ->where('rows.1.months.2.absent', 1)
                ->where('rows.1.totals.absent', 1)
            );

        $response = $this->actingAs($teacher)->get(route('teacher.attendance.recap-export', [
            'class_code' => $classroom->class_code,
            'semester' => 'genap',
            'year' => 2026,
        ]));

        $response->assertOk();
        $response->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        $content = $response->getContent();
        $this->assertStringStartsWith('PK', $content);

        $path = tempnam(sys_get_temp_dir(), 'recap-test-');
        file_put_contents($path, $content);

        $zip = new ZipArchive;
        $this->assertTrue($zip->open($path) === true);

        $sheet = $zip->getFromName('xl/worksheets/sheet1.xml');
        $zip->close();
        unlink($path);

        $this->assertIsString($sheet);
        $this->assertStringContainsString('REKAP ABSENSI', $sheet);
        $this->assertStringContainsString('JANUARI', $sheet);
        $this->assertStringContainsString('JUMLAH', $sheet);
        $this->assertStringContainsString('Ahmad', $sheet);
    }

    public function test_non_homeroom_teacher_cannot_access_recap(): void
    {
        $teacher = User::factory()->teacher()->create();

        $this->actingAs($teacher)
            ->get(route('teacher.attendance.recap'))
            ->assertForbidden();

        $this->actingAs($teacher)
            ->get(route('teacher.attendance.recap-export'))
            ->assertForbidden();
    }

    public function test_homeroom_teacher_cannot_recap_another_class(): void
    {
        $homeroom = User::factory()->homeroomTeacher('10A')->create();
        $owner = User::factory()->teacher()->create();

        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Basis Data',
            'class_code' => '11A',
            'code' => 'BD11A',
        ]);

        $this->actingAs($homeroom)
            ->get(route('teacher.attendance.recap', ['class_code' => '11A']))
            ->assertSessionHasErrors('class_code');
    }

    public function test_attendance_coordinator_can_recap_every_class(): void
    {
        $coordinator = User::factory()->attendanceCoordinator()->create();
        $owner = User::factory()->teacher()->create();

        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Pemrograman Web',
            'class_code' => '10A',
            'code' => 'PWEB10A',
        ]);

        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Basis Data',
            'class_code' => '11A',
            'code' => 'BD11A',
        ]);

        $this->actingAs($coordinator)
            ->get(route('teacher.attendance.recap'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/attendance/recap')
                ->where('canViewAllClasses', true)
                ->has('classGroups', 2)
            );
    }
}
