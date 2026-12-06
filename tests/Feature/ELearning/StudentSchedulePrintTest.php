<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentSchedulePrintTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_student_can_print_their_class_schedule(): void
    {
        $homeroom = User::factory()->homeroomTeacher('10-RPL')->create([
            'name' => 'Ponco Prasetyo',
        ]);
        $student = User::factory()->student()->create(['name' => 'Siswa Satu']);

        $classroom = Classroom::create([
            'teacher_id' => $homeroom->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
            'credits' => 3,
            'day_of_week' => 'Senin',
            'start_time' => '07:40',
            'end_time' => '09:00',
        ]);
        $classroom->students()->attach($student->id);

        $this->actingAs($student)
            ->get(route('student.schedule.print'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('print/student-schedule')
                ->where('classCode', '10-RPL')
                ->where('student.name', 'Siswa Satu')
                ->where('homeroomTeacher', 'Ponco Prasetyo')
                ->has('days', 5)
                ->where('days.0.day', 'Senin')
                ->where('days.0.rows.2.subject', 'Matematika')
                ->where('days.0.rows.2.rowspan', 2)
                ->where('days.0.rows.3.subject', null)
                ->where('days.0.rows.3.rowspan', 0)
            );
    }

    public function test_student_without_class_still_sees_print_page(): void
    {
        $student = User::factory()->student()->create();

        $this->actingAs($student)
            ->get(route('student.schedule.print'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('print/student-schedule')
                ->where('classCode', null)
                ->has('days', 5)
            );
    }

    public function test_teacher_cannot_access_student_schedule_print_page(): void
    {
        $teacher = User::factory()->teacher()->create();

        $this->actingAs($teacher)
            ->get(route('student.schedule.print'))
            ->assertForbidden();
    }
}
