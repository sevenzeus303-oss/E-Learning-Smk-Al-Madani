<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AccountManagerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_schedule_manager_can_view_account_list(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        User::factory()->teacher()->create(['name' => 'Guru Satu']);
        User::factory()->student()->create(['name' => 'Siswa Satu']);

        $this->actingAs($manager)
            ->get(route('teacher.accounts.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/accounts/index')
                ->where('stats.total', 3)
                ->where('stats.teachers', 2)
                ->where('stats.students', 1)
                ->has('accounts.data', 3)
            );
    }

    public function test_account_list_can_be_searched_and_filtered(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        User::factory()->teacher()->create(['name' => 'Wery Saputra']);
        User::factory()->student()->create(['name' => 'Ahmad Siswa']);

        $this->actingAs($manager)
            ->get(route('teacher.accounts.index', [
                'q' => 'Wery',
                'role' => 'teacher',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.q', 'Wery')
                ->where('filters.role', 'teacher')
                ->has('accounts.data', 1)
                ->where('accounts.data.0.name', 'Wery Saputra')
            );
    }

    public function test_account_list_includes_teacher_teaching_subjects(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $teacher = User::factory()->teacher()->create([
            'name' => 'Guru Mapel',
        ]);

        Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
            'credits' => 3,
            'day_of_week' => 'Senin',
            'start_time' => '08:00',
            'end_time' => '10:30',
        ]);

        $this->actingAs($manager)
            ->get(route('teacher.accounts.index', ['q' => 'Guru Mapel']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('accounts.data', 1)
                ->where('accounts.data.0.taught_classrooms.0.name', 'Matematika')
                ->where('accounts.data.0.taught_classrooms.0.class_code', '10-RPL')
            );
    }

    public function test_regular_teacher_cannot_manage_accounts(): void
    {
        $teacher = User::factory()->teacher()->create();

        $this->actingAs($teacher)
            ->get(route('teacher.accounts.index'))
            ->assertForbidden();

        $this->actingAs($teacher)
            ->post(route('teacher.accounts.store'), [
                'name' => 'Akun Baru',
                'email' => 'akun.baru@smkalmadani.sch.id',
                'role' => 'student',
                'password' => 'password',
            ])
            ->assertForbidden();
    }

    public function test_attendance_coordinator_cannot_manage_accounts(): void
    {
        $coordinator = User::factory()->attendanceCoordinator()->create();

        $this->actingAs($coordinator)
            ->get(route('teacher.accounts.index'))
            ->assertForbidden();
    }

    public function test_student_cannot_manage_accounts(): void
    {
        $student = User::factory()->student()->create();

        $this->actingAs($student)
            ->get(route('teacher.accounts.index'))
            ->assertForbidden();
    }

    public function test_schedule_manager_can_create_teacher_and_student_accounts(): void
    {
        $manager = User::factory()->scheduleManager()->create();

        $this->actingAs($manager)
            ->post(route('teacher.accounts.store'), [
                'name' => 'Guru Baru',
                'email' => 'Guru.Baru@SMKAlMadani.sch.id',
                'role' => 'teacher',
                'identity_number' => '1234567890',
                'password' => 'rahasia123',
                'is_attendance_coordinator' => true,
            ])
            ->assertSessionHasNoErrors();

        $teacher = User::query()->where('email', 'guru.baru@smkalmadani.sch.id')->firstOrFail();

        $this->assertSame('Guru Baru', $teacher->name);
        $this->assertTrue($teacher->isTeacher());
        $this->assertFalse($teacher->is_attendance_coordinator);
        $this->assertFalse($teacher->is_schedule_manager);
        $this->assertNotNull($teacher->email_verified_at);
        $this->assertTrue(Hash::check('rahasia123', $teacher->password));

        $this->actingAs($manager)
            ->post(route('teacher.accounts.store'), [
                'name' => 'Siswa Baru',
                'email' => 'siswa.baru@smkalmadani.sch.id',
                'role' => 'student',
                'identity_number' => '261999',
                'password' => 'rahasia123',
                'is_attendance_coordinator' => true,
                'is_schedule_manager' => true,
            ])
            ->assertSessionHasNoErrors();

        $student = User::query()->where('email', 'siswa.baru@smkalmadani.sch.id')->firstOrFail();

        $this->assertTrue($student->isStudent());
        $this->assertFalse($student->is_attendance_coordinator);
        $this->assertFalse($student->is_schedule_manager);
    }

    public function test_schedule_manager_can_update_an_account(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $student = User::factory()->student()->create([
            'name' => 'Nama Lama',
            'email' => 'lama@smkalmadani.sch.id',
        ]);

        $this->actingAs($manager)
            ->patch(route('teacher.accounts.update', $student), [
                'name' => 'Nama Baru',
                'email' => 'baru@smkalmadani.sch.id',
                'role' => 'student',
                'identity_number' => '9876543210',
                'is_attendance_coordinator' => true,
            ])
            ->assertSessionHasNoErrors();

        $student->refresh();

        $this->assertSame('Nama Baru', $student->name);
        $this->assertSame('baru@smkalmadani.sch.id', $student->email);
        $this->assertTrue($student->isStudent());
        $this->assertFalse($student->is_attendance_coordinator);
        $this->assertFalse($student->is_schedule_manager);
    }

    public function test_account_role_cannot_be_changed_when_editing(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $this->actingAs($manager)
            ->patch(route('teacher.accounts.update', $teacher), [
                'name' => $teacher->name,
                'email' => $teacher->email,
                'role' => 'student',
                'identity_number' => $teacher->identity_number,
            ])
            ->assertSessionHasErrors('role');

        $this->actingAs($manager)
            ->patch(route('teacher.accounts.update', $student), [
                'name' => $student->name,
                'email' => $student->email,
                'role' => 'teacher',
                'identity_number' => $student->identity_number,
            ])
            ->assertSessionHasErrors('role');

        $this->assertTrue($teacher->fresh()->isTeacher());
        $this->assertTrue($student->fresh()->isStudent());
    }

    public function test_schedule_manager_cannot_demote_own_role_and_keeps_manager_access(): void
    {
        $manager = User::factory()->scheduleManager()->create();

        $this->actingAs($manager)
            ->patch(route('teacher.accounts.update', $manager), [
                'name' => $manager->name,
                'email' => $manager->email,
                'role' => 'teacher',
                'identity_number' => $manager->identity_number,
                'is_schedule_manager' => false,
            ])
            ->assertSessionHasNoErrors();

        $this->assertTrue($manager->fresh()->isScheduleManager());

        $this->actingAs($manager)
            ->patch(route('teacher.accounts.update', $manager), [
                'name' => $manager->name,
                'email' => $manager->email,
                'role' => 'student',
                'identity_number' => $manager->identity_number,
            ])
            ->assertSessionHasErrors('role');

        $this->assertTrue($manager->fresh()->isTeacher());
    }

    public function test_editing_an_account_does_not_change_special_access_flags(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $coordinator = User::factory()->attendanceCoordinator()->create([
            'name' => 'Koordinator Lama',
        ]);

        $this->actingAs($manager)
            ->patch(route('teacher.accounts.update', $coordinator), [
                'name' => 'Koordinator Baru',
                'email' => $coordinator->email,
                'role' => 'teacher',
                'identity_number' => $coordinator->identity_number,
                'is_attendance_coordinator' => false,
                'is_schedule_manager' => false,
            ])
            ->assertSessionHasNoErrors();

        $coordinator->refresh();

        $this->assertSame('Koordinator Baru', $coordinator->name);
        $this->assertTrue($coordinator->is_attendance_coordinator);
        $this->assertFalse($coordinator->is_schedule_manager);
    }

    public function test_schedule_manager_can_delete_another_account_but_not_self(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $student = User::factory()->student()->create();

        $this->actingAs($manager)
            ->delete(route('teacher.accounts.destroy', $manager))
            ->assertForbidden();

        $this->actingAs($manager)
            ->delete(route('teacher.accounts.destroy', $student))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('users', ['id' => $student->id]);
    }

    public function test_schedule_manager_can_reset_account_password(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $student = User::factory()->student()->create([
            'password' => 'password-lama',
        ]);

        $this->actingAs($manager)
            ->post(route('teacher.accounts.reset-password', $student))
            ->assertSessionHasNoErrors();

        $this->assertTrue(Hash::check('password', $student->fresh()->password));
    }

    public function test_creating_a_student_with_a_class_enrolls_them_in_class_subjects(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $teacher = User::factory()->teacher()->create();

        $math = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);
        $indo = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'B. Indonesia',
            'class_code' => '10-RPL',
            'code' => 'BIN10RPL',
        ]);

        $this->actingAs($manager)
            ->post(route('teacher.accounts.store'), [
                'name' => 'Siswa Baru',
                'email' => 'siswa.baru@smkalmadani.sch.id',
                'role' => 'student',
                'identity_number' => '261999',
                'class_code' => '10-RPL',
                'password' => 'rahasia123',
            ])
            ->assertSessionHasNoErrors();

        $student = User::query()->where('email', 'siswa.baru@smkalmadani.sch.id')->firstOrFail();

        $this->assertEqualsCanonicalizing(
            [$math->id, $indo->id],
            $student->enrolledClassrooms()->pluck('classrooms.id')->all(),
        );
    }

    public function test_updating_a_student_class_moves_their_subject_enrollment(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create(['name' => 'Siswa Pindah']);

        $oldClassroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);
        $newClassroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '11-RPL',
            'code' => 'MTK11RPL',
        ]);
        $student->enrolledClassrooms()->attach($oldClassroom->id);

        $this->actingAs($manager)
            ->patch(route('teacher.accounts.update', $student), [
                'name' => $student->name,
                'email' => $student->email,
                'role' => 'student',
                'identity_number' => $student->identity_number,
                'class_code' => '11-RPL',
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(
            [$newClassroom->id],
            $student->enrolledClassrooms()->pluck('classrooms.id')->all(),
        );
    }

    public function test_account_list_exposes_class_options_and_student_enrollment(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create(['name' => 'Siswa Kelas']);
        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);
        $student->enrolledClassrooms()->attach($classroom->id);

        $this->actingAs($manager)
            ->get(route('teacher.accounts.index', ['q' => 'Siswa Kelas']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('classGroups', 1)
                ->where('classGroups.0.class_code', '10-RPL')
                ->where('accounts.data.0.enrolled_classrooms.0.class_code', '10-RPL')
            );
    }
}
