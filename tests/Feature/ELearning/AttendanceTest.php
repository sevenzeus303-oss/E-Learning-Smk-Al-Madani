<?php

namespace Tests\Feature\ELearning;

use App\Enums\AttendanceStatus;
use App\Models\AttendanceRecord;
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
        $student1 = User::factory()->student()->create();
        $student2 = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Biologi X-A',
            'code' => 'BIO10A',
        ]);
        $classroom->students()->attach([$student1->id, $student2->id]);

        $createResponse = $this->actingAs($teacher)->post(route('teacher.attendance.store'), [
            'classroom_id' => $classroom->id,
            'title' => 'Pertemuan 1',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        $session = AttendanceSession::query()->where('classroom_id', $classroom->id)->firstOrFail();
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

    public function test_enrolled_student_can_check_in_when_session_is_open(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Sejarah XI-B',
            'code' => 'SEJ11B',
        ]);
        $classroom->students()->attach($student->id);

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'teacher_id' => $teacher->id,
            'title' => 'Pertemuan 2',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        $response = $this->actingAs($student)->post(route('student.attendance.check-in', $session), [
            'status' => AttendanceStatus::Present->value,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('attendance_records', [
            'attendance_session_id' => $session->id,
            'student_id' => $student->id,
            'status' => AttendanceStatus::Present->value,
            'marked_by' => 'student',
        ]);
    }

    public function test_student_cannot_check_in_when_session_is_closed_or_not_enrolled(): void
    {
        $teacher = User::factory()->teacher()->create();
        $enrolledStudent = User::factory()->student()->create();
        $outsider = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Geografi X',
            'code' => 'GEO10A',
        ]);
        $classroom->students()->attach($enrolledStudent->id);

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'teacher_id' => $teacher->id,
            'title' => 'Pertemuan 3',
            'session_date' => now()->toDateString(),
            'is_open' => false,
        ]);

        $this->actingAs($enrolledStudent)
            ->post(route('student.attendance.check-in', $session), [
                'status' => AttendanceStatus::Present->value,
            ])
            ->assertSessionHasErrors('status');

        $this->actingAs($outsider)
            ->post(route('student.attendance.check-in', $session), [
                'status' => AttendanceStatus::Present->value,
            ])
            ->assertForbidden();
    }

    public function test_student_cannot_overwrite_attendance_already_marked_by_teacher(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Ekonomi XI',
            'code' => 'EKO11A',
        ]);
        $classroom->students()->attach($student->id);

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'teacher_id' => $teacher->id,
            'title' => 'Pertemuan 4',
            'session_date' => now()->toDateString(),
            'is_open' => true,
        ]);

        AttendanceRecord::create([
            'attendance_session_id' => $session->id,
            'student_id' => $student->id,
            'status' => AttendanceStatus::Absent,
            'marked_by' => 'teacher',
            'marked_by_user_id' => $teacher->id,
            'checked_in_at' => now(),
        ]);

        $this->actingAs($student)
            ->post(route('student.attendance.check-in', $session), [
                'status' => AttendanceStatus::Present->value,
            ])
            ->assertSessionHasErrors('status');

        $this->assertDatabaseHas('attendance_records', [
            'attendance_session_id' => $session->id,
            'student_id' => $student->id,
            'status' => AttendanceStatus::Absent->value,
        ]);
    }
}
