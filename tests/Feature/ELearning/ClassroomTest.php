<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClassroomTest extends TestCase
{
    use RefreshDatabase;

    public function test_schedule_manager_can_create_classroom(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $teacher = User::factory()->teacher()->create();

        $response = $this->actingAs($manager)->post(route('teacher.classrooms.store'), [
            'teacher_id' => $teacher->id,
            'name' => 'Fisika XII-A',
            'subject' => 'Fisika',
            'class_code' => '12-RPL',
            'day_of_week' => 'Senin',
            'start_time' => '08:00',
            'end_time' => '09:00',
            'description' => 'Kelas Fisika Lanjutan',
        ]);

        $classroom = Classroom::query()->where('name', 'Fisika XII-A')->firstOrFail();
        $response->assertRedirect(route('teacher.classrooms.show', $classroom));
        $this->assertSame($teacher->id, $classroom->teacher_id);
    }

    public function test_regular_teacher_cannot_create_classroom(): void
    {
        $teacher = User::factory()->teacher()->create();

        $this->actingAs($teacher)
            ->post(route('teacher.classrooms.store'), [
                'name' => 'Fisika XII-A',
                'subject' => 'Fisika',
                'class_code' => '12-RPL',
                'day_of_week' => 'Senin',
                'start_time' => '08:00',
                'end_time' => '09:00',
            ])
            ->assertForbidden();

        $this->assertDatabaseMissing('classrooms', ['name' => 'Fisika XII-A']);
    }

    public function test_regular_teacher_cannot_update_or_delete_classroom(): void
    {
        $teacher = User::factory()->teacher()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Kimia XI',
            'class_code' => '11-RPL',
            'code' => 'KIM11A',
        ]);

        $this->actingAs($teacher)
            ->patch(route('teacher.classrooms.update', $classroom), [
                'name' => 'Kimia XII',
                'class_code' => '12-RPL',
            ])
            ->assertForbidden();

        $this->actingAs($teacher)
            ->delete(route('teacher.classrooms.destroy', $classroom))
            ->assertForbidden();

        $this->assertDatabaseHas('classrooms', ['id' => $classroom->id, 'name' => 'Kimia XI']);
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
