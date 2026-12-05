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

class AttendanceCoordinatorTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_coordinator_can_record_attendance_for_any_class(): void
    {
        $owner = User::factory()->teacher()->create();
        $coordinator = User::factory()->attendanceCoordinator()->create();
        $student = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);
        $classroom->students()->attach($student->id);

        $this->actingAs($coordinator)
            ->post(route('teacher.attendance.store'), [
                'class_code' => '10-RPL',
                'title' => 'Absensi Harian',
                'session_date' => now()->toDateString(),
            ])
            ->assertSessionHasNoErrors();

        $session = AttendanceSession::query()->where('class_code', '10-RPL')->firstOrFail();

        $this->assertSame($coordinator->id, $session->teacher_id);

        $this->actingAs($coordinator)
            ->post(route('teacher.attendance.mark', $session), [
                'records' => [
                    ['student_id' => $student->id, 'status' => AttendanceStatus::Present->value],
                ],
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('attendance_records', [
            'attendance_session_id' => $session->id,
            'student_id' => $student->id,
            'status' => AttendanceStatus::Present->value,
        ]);
    }

    public function test_coordinator_can_manage_a_session_created_by_another_teacher(): void
    {
        $owner = User::factory()->teacher()->create();
        $coordinator = User::factory()->attendanceCoordinator()->create();
        $student = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Fisika',
            'class_code' => '12-TKJ',
            'code' => 'FS12TKJ',
        ]);
        $classroom->students()->attach($student->id);

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'class_code' => $classroom->class_code,
            'teacher_id' => $owner->id,
            'title' => 'Absensi Harian',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        $this->actingAs($coordinator)
            ->get(route('teacher.attendance.show', $session))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/attendance/show')
                ->where('session.can_manage', true)
                ->has('roster', 1)
            );

        $this->actingAs($coordinator)
            ->post(route('teacher.attendance.mark', $session), [
                'records' => [
                    ['student_id' => $student->id, 'status' => AttendanceStatus::Sick->value],
                ],
            ])
            ->assertSessionHasNoErrors();
    }

    public function test_coordinator_can_recap_and_export_all_classes(): void
    {
        $owner = User::factory()->teacher()->create();
        $coordinator = User::factory()->attendanceCoordinator()->create();
        $ahmad = User::factory()->student()->create(['name' => 'Ahmad']);
        $budi = User::factory()->student()->create(['name' => 'Budi']);

        $ten = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);
        $ten->students()->attach($ahmad->id);

        $eleven = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Fisika',
            'class_code' => '11-TKJ',
            'code' => 'FS11TKJ',
        ]);
        $eleven->students()->attach($budi->id);

        $tenSession = AttendanceSession::create([
            'classroom_id' => $ten->id,
            'class_code' => $ten->class_code,
            'teacher_id' => $owner->id,
            'title' => 'Absensi Harian',
            'session_date' => '2026-01-10',
            'is_open' => false,
        ]);

        $elevenSession = AttendanceSession::create([
            'classroom_id' => $eleven->id,
            'class_code' => $eleven->class_code,
            'teacher_id' => $owner->id,
            'title' => 'Absensi Harian',
            'session_date' => '2026-02-10',
            'is_open' => false,
        ]);

        AttendanceRecord::create([
            'attendance_session_id' => $tenSession->id,
            'student_id' => $ahmad->id,
            'status' => AttendanceStatus::Sick,
            'marked_by' => 'teacher',
            'checked_in_at' => now(),
        ]);

        AttendanceRecord::create([
            'attendance_session_id' => $elevenSession->id,
            'student_id' => $budi->id,
            'status' => AttendanceStatus::Absent,
            'marked_by' => 'teacher',
            'checked_in_at' => now(),
        ]);

        $this->actingAs($coordinator)
            ->get(route('teacher.attendance.recap', [
                'class_code' => 'all',
                'semester' => 'genap',
                'year' => 2026,
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/attendance/recap')
                ->where('selectedClassCode', 'all')
                ->where('canViewAllClasses', true)
                ->has('classGroups', 2)
                ->has('rows', 2)
                ->where('rows.0.student.name', 'Ahmad')
                ->where('rows.0.class_code', '10-RPL')
                ->where('rows.0.totals.sick', 1)
                ->where('rows.1.student.name', 'Budi')
                ->where('rows.1.class_code', '11-TKJ')
                ->where('rows.1.totals.absent', 1)
            );

        $response = $this->actingAs($coordinator)
            ->get(route('teacher.attendance.recap-export', [
                'class_code' => 'all',
                'semester' => 'genap',
                'year' => 2026,
            ]));

        $response->assertOk();

        $path = tempnam(sys_get_temp_dir(), 'recap-test-');
        file_put_contents($path, $response->getContent());

        $zip = new ZipArchive;
        $this->assertTrue($zip->open($path) === true);
        $sheet = $zip->getFromName('xl/worksheets/sheet1.xml');
        $zip->close();
        unlink($path);

        $this->assertIsString($sheet);
        $this->assertStringContainsString('Ahmad', $sheet);
        $this->assertStringContainsString('Budi', $sheet);
        $this->assertStringContainsString('10-RPL', $sheet);
        $this->assertStringContainsString('11-TKJ', $sheet);
    }

    public function test_regular_teacher_cannot_recap_all_classes(): void
    {
        $teacher = User::factory()->teacher()->create();

        Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);

        $this->actingAs($teacher)
            ->get(route('teacher.attendance.recap', ['class_code' => 'all']))
            ->assertSessionHasErrors('class_code');
    }

    public function test_coordinator_cannot_access_quiz_features(): void
    {
        $coordinator = User::factory()->attendanceCoordinator()->create();

        $this->actingAs($coordinator)
            ->get(route('teacher.quizzes.index'))
            ->assertForbidden();

        $this->actingAs($coordinator)
            ->get(route('teacher.quizzes.create'))
            ->assertForbidden();
    }

    public function test_coordinator_cannot_create_classroom_schedule(): void
    {
        $coordinator = User::factory()->attendanceCoordinator()->create();

        $this->actingAs($coordinator)
            ->post(route('teacher.classrooms.store'), [
                'name' => 'Matematika',
                'class_code' => '10-RPL',
                'day_of_week' => 'Senin',
                'start_time' => '08:00',
                'end_time' => '10:30',
            ])
            ->assertForbidden();

        $this->assertDatabaseMissing('classrooms', [
            'teacher_id' => $coordinator->id,
            'name' => 'Matematika',
        ]);
    }
}
