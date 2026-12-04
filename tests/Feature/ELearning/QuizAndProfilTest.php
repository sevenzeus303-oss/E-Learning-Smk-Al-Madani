<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuizAndProfilTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_view_and_update_profil_page(): void
    {
        $student = User::factory()->student()->create([
            'name' => 'Nama Lama',
            'email' => 'lama@smkalmadani.sch.id',
        ]);

        $this->actingAs($student)
            ->get(route('profil.index'))
            ->assertOk();

        $this->actingAs($student)
            ->patch(route('profil.update'), [
                'name' => 'Nama Baru',
                'email' => 'baru@smkalmadani.sch.id',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('users', [
            'id' => $student->id,
            'name' => 'Nama Baru',
            'email' => 'baru@smkalmadani.sch.id',
        ]);
    }

    public function test_teacher_can_create_quiz_and_student_can_submit_answers_and_get_graded(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();
        $outsider = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'ADMINISTRASI JARINGAN',
            'code' => 'ASJ11A',
            'day_of_week' => 'Jumat',
            'start_time' => '08:00',
            'end_time' => '10:30',
        ]);
        $classroom->students()->attach($student->id);

        $createResponse = $this->actingAs($teacher)->post(route('teacher.quizzes.store'), [
            'classroom_id' => $classroom->id,
            'title' => 'Kuis 1 - Subnetting',
            'description' => 'Pilih jawaban yang tepat.',
            'duration_minutes' => 25,
            'is_published' => true,
            'questions' => [
                [
                    'question_text' => 'Berapa jumlah bit pada IPv4?',
                    'option_a' => '16 bit',
                    'option_b' => '32 bit',
                    'option_c' => '64 bit',
                    'option_d' => '128 bit',
                    'correct_option' => 'b',
                    'points' => 50,
                ],
                [
                    'question_text' => 'Protokol untuk menerjemahkan domain ke IP adalah?',
                    'option_a' => 'DNS',
                    'option_b' => 'FTP',
                    'option_c' => 'SMTP',
                    'option_d' => 'SNMP',
                    'correct_option' => 'a',
                    'points' => 50,
                ],
            ],
        ]);

        $quiz = Quiz::query()->where('classroom_id', $classroom->id)->with('questions')->firstOrFail();
        $createResponse->assertRedirect(route('teacher.quizzes.show', $quiz));
        $this->assertCount(2, $quiz->questions);

        // Outsider cannot view or submit quiz
        $this->actingAs($outsider)
            ->get(route('student.quizzes.show', $quiz))
            ->assertForbidden();

        // Enrolled student submits 1 correct (50 pts) and 1 wrong (0 pts) => 50/100
        $q1 = $quiz->questions[0];
        $q2 = $quiz->questions[1];

        $submitResponse = $this->actingAs($student)->post(route('student.quizzes.submit', $quiz), [
            'answers' => [
                (string) $q1->id => 'b',
                (string) $q2->id => 'c',
            ],
        ]);

        $submitResponse->assertSessionHasNoErrors();

        $this->assertDatabaseHas('quiz_attempts', [
            'quiz_id' => $quiz->id,
            'student_id' => $student->id,
            'score' => 50,
            'correct_count' => 1,
            'total_questions' => 2,
        ]);

        // Cannot submit twice
        $this->actingAs($student)
            ->post(route('student.quizzes.submit', $quiz), [
                'answers' => [
                    (string) $q1->id => 'b',
                    (string) $q2->id => 'a',
                ],
            ])
            ->assertSessionHasErrors('answers');
    }
}

