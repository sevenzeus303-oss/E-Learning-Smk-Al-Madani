<?php

namespace Tests\Feature\ELearning;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_can_register_as_teacher_or_student(): void
    {
        $teacherResponse = $this->post(route('register.store'), [
            'name' => 'Guru Test',
            'email' => 'guru.reg@example.com',
            'role' => UserRole::Teacher->value,
            'identity_number' => 'NIP-001',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $teacherResponse->assertRedirect(route('dashboard', absolute: false));
        $this->assertDatabaseHas('users', [
            'email' => 'guru.reg@example.com',
            'role' => UserRole::Teacher->value,
            'identity_number' => 'NIP-001',
        ]);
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

        $this->actingAs($student)
            ->get(route('teacher.assignments.index'))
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

        $this->actingAs($teacher)
            ->get(route('student.assignments.index'))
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

        $response = $this->post(route('login.store'), [
            'email' => '19880412',
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($teacher);
        $response->assertRedirect(route('dashboard', absolute: false));
    }
}
