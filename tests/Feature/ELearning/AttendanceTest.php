<?php

namespace Tests\Feature\ELearning;

use App\Enums\AttendanceStatus;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AttendanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_can_create_session_and_mark_student_attendance(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student1 = User::factory()->student()->create(['identity_number' => '261001']);
        $student2 = User::factory()->student()->create(['identity_number' => '261002']);

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Biologi',
            'class_code' => '10-RPL',
            'code' => 'BIO10A',
        ]);
        $classroom->students()->attach([$student1->id, $student2->id]);

        $createResponse = $this->actingAs($teacher)->post(route('teacher.attendance.store'), [
            'class_code' => $classroom->class_code,
            'title' => 'Presensi Harian',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        $session = AttendanceSession::query()->where('class_code', $classroom->class_code)->firstOrFail();
        $createResponse->assertRedirect(route('teacher.attendance.show', $session));

        $markResponse = $this->actingAs($teacher)->post(route('teacher.attendance.mark', $session), [
            'records' => [
                ['student_id' => $student1->id, 'status' => AttendanceStatus::Present->value, 'notes' => null],
                ['student_id' => $student2->id, 'status' => AttendanceStatus::Sick->value, 'notes' => 'Demam'],
            ],
        ]);

        $markResponse->assertSessionHasNoErrors();

        $this->assertDatabaseHas('attendance_records', [
            'attendance_session_id' => $session->id,
            'student_id' => $student1->id,
            'status' => AttendanceStatus::Present->value,
            'marked_by' => 'teacher',
        ]);
        $this->assertDatabaseHas('attendance_records', [
            'attendance_session_id' => $session->id,
            'student_id' => $student2->id,
            'status' => AttendanceStatus::Sick->value,
            'notes' => 'Demam',
            'marked_by' => 'teacher',
        ]);
    }

    public function test_teacher_can_scan_student_nis_barcode_to_record_present(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create([
            'name' => 'ADIA CETTA RAIHANAH',
            'identity_number' => '261755',
        ]);

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'DDPK',
            'class_code' => '10-RPL',
            'code' => 'DDPK10RPL',
        ]);
        $classroom->students()->attach($student->id);

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'class_code' => '10-RPL',
            'teacher_id' => $teacher->id,
            'title' => 'Presensi Barcode 10-RPL',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        $response = $this->actingAs($teacher)->post(route('teacher.attendance.scan', $session), [
            'nis' => ' 261755 ',
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('attendance_records', [
            'attendance_session_id' => $session->id,
            'student_id' => $student->id,
            'status' => AttendanceStatus::Present->value,
            'marked_by' => 'teacher',
            'marked_by_user_id' => $teacher->id,
        ]);

        // Re-scanning the same student barcode remains idempotent.
        $this->actingAs($teacher)
            ->post(route('teacher.attendance.scan', $session), ['nis' => '261755'])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseCount('attendance_records', 1);
    }

    public function test_teacher_cannot_scan_outsider_nis_or_into_closed_session(): void
    {
        $teacher = User::factory()->teacher()->create();
        $enrolledStudent = User::factory()->student()->create(['identity_number' => '261755']);
        $otherClassStudent = User::factory()->student()->create(['identity_number' => '261999']);

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'DDPK',
            'class_code' => '10-RPL',
            'code' => 'DDPK10A',
        ]);
        $classroom->students()->attach($enrolledStudent->id);

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'class_code' => '10-RPL',
            'teacher_id' => $teacher->id,
            'title' => 'Presensi Barcode',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        // Outsider NIS is rejected
        $this->actingAs($teacher)
            ->post(route('teacher.attendance.scan', $session), [
                'nis' => $otherClassStudent->identity_number,
            ])
            ->assertSessionHasErrors('nis');

        // Closed session rejects scans
        $session->update(['is_open' => false]);

        $this->actingAs($teacher)
            ->post(route('teacher.attendance.scan', $session), [
                'nis' => $enrolledStudent->identity_number,
            ])
            ->assertSessionHasErrors('nis');

        $this->assertDatabaseCount('attendance_records', 0);
    }

    public function test_students_cannot_self_check_in_or_use_teacher_scanner(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create(['identity_number' => '261755']);

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'DDPK',
            'class_code' => '10-RPL',
            'code' => 'DDPK10B',
        ]);
        $classroom->students()->attach($student->id);

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'class_code' => '10-RPL',
            'teacher_id' => $teacher->id,
            'title' => 'Presensi Barcode',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        // Student self check-in route no longer exists
        $this->actingAs($student)
            ->post("/student/attendance/{$session->id}/check-in", [
                'status' => AttendanceStatus::Present->value,
            ])
            ->assertNotFound();

        // Student cannot call teacher barcode scan endpoint
        $this->actingAs($student)
            ->post(route('teacher.attendance.scan', $session), [
                'nis' => '261755',
            ])
            ->assertForbidden();

        // Student can still view their NIS barcode & read-only attendance history page
        $this->actingAs($student)
            ->get(route('student.attendance.index'))
            ->assertOk();
    }

    public function test_only_one_teacher_can_create_the_daily_session_for_a_class(): void
    {
        $teacher = User::factory()->teacher()->create();
        $otherTeacher = User::factory()->teacher()->create();

        Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '10A',
            'code' => 'MTK10A',
        ]);

        Classroom::create([
            'teacher_id' => $otherTeacher->id,
            'name' => 'Fisika',
            'class_code' => '10A',
            'code' => 'FS10A',
        ]);

        $date = now()->toDateString();

        $this->actingAs($teacher)->post(route('teacher.attendance.store'), [
            'class_code' => '10A',
            'title' => 'Absensi Harian',
            'session_date' => $date,
        ])->assertSessionHasNoErrors();

        $this->actingAs($otherTeacher)->post(route('teacher.attendance.store'), [
            'class_code' => '10A',
            'title' => 'Absensi Harian Kedua',
            'session_date' => $date,
        ])->assertSessionHasErrors('class_code');

        $this->assertDatabaseCount('attendance_sessions', 1);
    }
}
