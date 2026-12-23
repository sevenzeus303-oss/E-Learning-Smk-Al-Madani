<?php

namespace Tests\Feature\ELearning;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_is_disabled(): void
    {
        $this->get('/register')->assertNotFound();

        $this->post('/register', [
            'name' => 'User Test',
            'email' => 'user.reg@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertNotFound();
    }

    public function test_removed_elearning_routes_return_not_found(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        foreach (['/teacher/assignments', '/teacher/quizzes', '/teacher/materials'] as $uri) {
            $this->actingAs($teacher)->get($uri)->assertNotFound();
        }

        foreach (['/student/assignments', '/student/quizzes', '/student/materials'] as $uri) {
            $this->actingAs($student)->get($uri)->assertNotFound();
        }
    }

    public function test_student_cannot_access_teacher_routes(): void
    {
        $student = User::factory()->student()->create();

        $this->actingAs($student)
            ->get(route('teacher.classrooms.index'))
            ->assertForbidden();

        $this->actingAs($student)
            ->get(route('teacher.attendance.index'))
            ->assertForbidden();
    }

    public function test_teacher_cannot_access_student_routes(): void
    {
        $teacher = User::factory()->teacher()->create();

        $this->actingAs($teacher)
            ->get(route('student.classrooms.index'))
            ->assertForbidden();

        $this->actingAs($teacher)
            ->get(route('student.attendance.index'))
            ->assertForbidden();
    }

    public function test_teacher_and_student_can_access_dashboard(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $this->actingAs($teacher)->get(route('dashboard'))->assertOk();
        $this->actingAs($student)->get(route('dashboard'))->assertOk();
    }

    public function test_users_can_login_using_nip_or_nis_identity_number(): void
    {
        $teacher = User::factory()->teacher()->create([
            'identity_number' => '19880412',
            'password' => 'password',
        ]);

        $response = $this->withCaptcha()->post(route('login.store'), [
            'email' => '19880412',
            'password' => 'password',
            'captcha_answer' => self::CAPTCHA_ANSWER,
        ]);

        $this->assertAuthenticatedAs($teacher);
        $response->assertRedirect(route('dashboard', absolute: false));
    }
}
