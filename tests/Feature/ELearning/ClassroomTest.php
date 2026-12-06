<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClassroomTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_can_create_classroom(): void
    {
        $teacher = User::factory()->teacher()->create();

        $response = $this->actingAs($teacher)->post(route('teacher.classrooms.store'), [
            'name' => 'Fisika XII-A',
            'subject' => 'Fisika',
            'description' => 'Kelas Fisika Lanjutan',
        ]);

        $classroom = Classroom::query()->where('name', 'Fisika XII-A')->firstOrFail();
        $response->assertRedirect(route('teacher.classrooms.show', $classroom));
    }

    public function test_students_cannot_join_classrooms_by_code(): void
    {
        $student = User::factory()->student()->create();

        $this->actingAs($student)
            ->post('/student/classrooms/join', ['code' => 'INVALID'])
            ->assertMethodNotAllowed();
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
