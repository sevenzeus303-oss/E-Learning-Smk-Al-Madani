<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClassroomTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_can_create_classroom_and_student_can_join_by_code(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $response = $this->actingAs($teacher)->post(route('teacher.classrooms.store'), [
            'name' => 'Fisika XII-A',
            'subject' => 'Fisika',
            'description' => 'Kelas Fisika Lanjutan',
        ]);

        $classroom = Classroom::query()->where('name', 'Fisika XII-A')->firstOrFail();
        $response->assertRedirect(route('teacher.classrooms.show', $classroom));

        $joinResponse = $this->actingAs($student)->post(route('student.classrooms.join'), [
            'code' => strtolower($classroom->code),
        ]);

        $joinResponse->assertRedirect(route('student.classrooms.show', $classroom));
        $this->assertTrue($classroom->students()->where('users.id', $student->id)->exists());
    }

    public function test_student_gets_validation_error_when_joining_with_invalid_code(): void
    {
        $student = User::factory()->student()->create();

        $response = $this->actingAs($student)->post(route('student.classrooms.join'), [
            'code' => 'INVALID',
        ]);

        $response->assertSessionHasErrors('code');
    }

    public function test_teacher_cannot_view_another_teachers_classroom(): void
    {
        $teacher1 = User::factory()->teacher()->create();
        $teacher2 = User::factory()->teacher()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher1->id,
            'name' => 'Kimia XI',
            'code' => 'KIM11A',
        ]);

        $this->actingAs($teacher2)
            ->get(route('teacher.classrooms.show', $classroom))
            ->assertForbidden();
    }
}
