<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ScheduleManagerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_schedule_manager_can_see_all_classrooms_and_teacher_options(): void
    {
        $owner = User::factory()->teacher()->create(['name' => 'Guru Matematika']);
        $manager = User::factory()->scheduleManager()->create();

        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);

        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Fisika',
            'class_code' => '11-TKJ',
            'code' => 'FS11TKJ',
        ]);

        $this->actingAs($manager)
            ->get(route('teacher.classrooms.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/classrooms/index')
                ->where('isScheduleManager', true)
                ->has('classrooms', 2)
                ->has('teachers', 2)
            );
    }

    public function test_schedule_manager_can_create_schedule_for_another_teacher(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();

        $this->actingAs($manager)
            ->post(route('teacher.classrooms.store'), [
                'teacher_id' => $owner->id,
                'name' => 'Pemrograman Web',
                'class_code' => '10-RPL',
                'day_of_week' => 'Senin',
                'start_time' => '08:00',
                'end_time' => '10:30',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('classrooms', [
            'teacher_id' => $owner->id,
            'name' => 'Pemrograman Web',
            'class_code' => '10-RPL',
        ]);
    }

    public function test_schedule_manager_can_create_multiple_time_slots_in_one_schedule(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();

        $this->actingAs($manager)
            ->post(route('teacher.classrooms.store'), [
                'teacher_id' => $owner->id,
                'name' => 'IPAS',
                'class_code' => '10-TKJ',
                'course_code' => 'IPA10',
                'credits' => 4,
                'schedule_slots' => [
                    ['day_of_week' => 'Selasa', 'start_time' => '08:20', 'end_time' => '09:00'],
                    ['day_of_week' => 'Selasa', 'start_time' => '09:20', 'end_time' => '10:40'],
                    ['day_of_week' => 'Rabu', 'start_time' => '09:20', 'end_time' => '11:20'],
                ],
            ])
            ->assertSessionHasNoErrors();

        $classroom = Classroom::query()->where('name', 'IPAS')->firstOrFail();

        $this->assertSame('R. 10-TKJ', $classroom->room);
        $this->assertSame('Selasa', $classroom->day_of_week);
        $this->assertSame('08:20', $classroom->start_time);
        $this->assertSame('09:00', $classroom->end_time);
        $this->assertCount(3, $classroom->schedule_slots ?? []);
    }

    public function test_regular_teacher_cannot_create_schedule(): void
    {
        $teacher = User::factory()->teacher()->create();
        $other = User::factory()->teacher()->create();

        $this->actingAs($teacher)
            ->post(route('teacher.classrooms.store'), [
                'teacher_id' => $other->id,
                'name' => 'Sejarah',
                'class_code' => '12-TKJ',
                'day_of_week' => 'Selasa',
                'start_time' => '08:00',
                'end_time' => '09:30',
            ])
            ->assertForbidden();

        $this->assertDatabaseMissing('classrooms', [
            'name' => 'Sejarah',
        ]);
    }

    public function test_schedule_manager_can_update_and_delete_any_schedule(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();

        $classroom = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);

        $this->actingAs($manager)
            ->patch(route('teacher.classrooms.update', $classroom), [
                'teacher_id' => $owner->id,
                'name' => 'Matematika Lanjut',
                'class_code' => '10-RPL',
                'day_of_week' => 'Rabu',
                'start_time' => '10:00',
                'end_time' => '11:30',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('classrooms', [
            'id' => $classroom->id,
            'name' => 'Matematika Lanjut',
        ]);

        $this->actingAs($manager)
            ->delete(route('teacher.classrooms.destroy', $classroom))
            ->assertRedirect(route('teacher.classrooms.index'));

        $this->assertDatabaseMissing('classrooms', ['id' => $classroom->id]);
    }

    public function test_schedule_manager_can_delete_all_schedules(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();

        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10A',
        ]);
        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Fisika',
            'class_code' => '10-RPL',
            'code' => 'FS10A',
        ]);
        Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Sejarah',
            'class_code' => '11-TKJ',
            'code' => 'SJ11A',
        ]);

        $this->actingAs($manager)
            ->delete(route('teacher.classrooms.destroy-all'), [
                'class_code' => '10-RPL',
            ])
            ->assertRedirect();

        $this->assertDatabaseMissing('classrooms', ['class_code' => '10-RPL']);
        $this->assertDatabaseHas('classrooms', ['class_code' => '11-TKJ']);

        $this->actingAs($manager)
            ->delete(route('teacher.classrooms.destroy-all'))
            ->assertRedirect();

        $this->assertDatabaseCount('classrooms', 0);
    }

    public function test_regular_teacher_cannot_delete_all_schedules(): void
    {
        $teacher = User::factory()->teacher()->create();

        Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10A',
        ]);

        $this->actingAs($teacher)
            ->delete(route('teacher.classrooms.destroy-all'))
            ->assertForbidden();

        $this->assertDatabaseCount('classrooms', 1);
    }

    public function test_schedule_manager_can_filter_schedule_by_teacher(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $first = User::factory()->teacher()->create();
        $second = User::factory()->teacher()->create();

        Classroom::create([
            'teacher_id' => $first->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);

        Classroom::create([
            'teacher_id' => $second->id,
            'name' => 'Fisika',
            'class_code' => '11-TKJ',
            'code' => 'FS11TKJ',
        ]);

        $this->actingAs($manager)
            ->get(route('teacher.classrooms.index', [
                'teacher_id' => $first->id,
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('selectedTeacherId', $first->id)
                ->has('classrooms', 1)
                ->where('classrooms.0.name', 'Matematika')
                ->where('classrooms.0.teacher_id', $first->id)
            );
    }

    public function test_creating_a_schedule_enrolls_existing_students_of_that_class(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();
        $student = User::factory()->student()->create();
        $classmate = User::factory()->student()->create();
        $otherStudent = User::factory()->student()->create();

        $existing = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);
        $otherClass = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '11-RPL',
            'code' => 'MTK11RPL',
        ]);
        $student->enrolledClassrooms()->attach($existing->id);
        $classmate->enrolledClassrooms()->attach($existing->id);
        $otherStudent->enrolledClassrooms()->attach($otherClass->id);

        $this->actingAs($manager)
            ->post(route('teacher.classrooms.store'), [
                'teacher_id' => $owner->id,
                'name' => 'Pemrograman Web',
                'class_code' => '10-RPL',
                'schedule_slots' => [
                    ['day_of_week' => 'Senin', 'start_time' => '08:00', 'end_time' => '10:30'],
                ],
            ])
            ->assertSessionHasNoErrors();

        $classroom = Classroom::query()->where('name', 'Pemrograman Web')->firstOrFail();

        $this->assertEqualsCanonicalizing(
            [$student->id, $classmate->id],
            $classroom->students()->pluck('users.id')->all(),
        );
    }

    public function test_changing_schedule_class_moves_its_students_to_the_new_class(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();
        $oldStudent = User::factory()->student()->create();
        $newStudent = User::factory()->student()->create();

        $oldSibling = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);
        $newSibling = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '11-RPL',
            'code' => 'MTK11RPL',
        ]);
        $moving = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Fisika',
            'class_code' => '10-RPL',
            'code' => 'FS10RPL',
        ]);
        $oldStudent->enrolledClassrooms()->attach([$oldSibling->id, $moving->id]);
        $newStudent->enrolledClassrooms()->attach($newSibling->id);

        $this->actingAs($manager)
            ->patch(route('teacher.classrooms.update', $moving), [
                'teacher_id' => $owner->id,
                'name' => 'Fisika',
                'class_code' => '11-RPL',
                'schedule_slots' => [
                    ['day_of_week' => 'Selasa', 'start_time' => '08:00', 'end_time' => '09:30'],
                ],
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(
            [$newStudent->id],
            $moving->students()->pluck('users.id')->all(),
        );
    }

    public function test_schedule_conflict_for_same_teacher_or_class_is_rejected(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();

        $existing = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
            'day_of_week' => 'Senin',
            'start_time' => '08:00',
            'end_time' => '10:00',
        ]);

        $this->actingAs($manager)
            ->post(route('teacher.classrooms.store'), [
                'teacher_id' => $owner->id,
                'name' => 'Fisika',
                'class_code' => '11-TKJ',
                'schedule_slots' => [
                    ['day_of_week' => 'Senin', 'start_time' => '09:00', 'end_time' => '11:00'],
                ],
            ])
            ->assertSessionHasErrors('schedule_slots');

        $otherTeacher = User::factory()->teacher()->create();

        $this->actingAs($manager)
            ->post(route('teacher.classrooms.store'), [
                'teacher_id' => $otherTeacher->id,
                'name' => 'Sejarah',
                'class_code' => '10-RPL',
                'schedule_slots' => [
                    ['day_of_week' => 'Senin', 'start_time' => '09:00', 'end_time' => '11:00'],
                ],
            ])
            ->assertSessionHasErrors('schedule_slots');

        $this->actingAs($manager)
            ->patch(route('teacher.classrooms.update', $existing), [
                'teacher_id' => $owner->id,
                'name' => 'Matematika',
                'class_code' => '10-RPL',
                'schedule_slots' => [
                    ['day_of_week' => 'Senin', 'start_time' => '10:00', 'end_time' => '11:00'],
                ],
            ])
            ->assertSessionHasNoErrors();
    }

    public function test_schedule_end_time_must_be_after_start_time(): void
    {
        $owner = User::factory()->teacher()->create();
        $manager = User::factory()->scheduleManager()->create();

        $this->actingAs($manager)
            ->post(route('teacher.classrooms.store'), [
                'teacher_id' => $owner->id,
                'name' => 'Fisika',
                'class_code' => '11-TKJ',
                'schedule_slots' => [
                    ['day_of_week' => 'Senin', 'start_time' => '10:00', 'end_time' => '09:00'],
                ],
            ])
            ->assertSessionHasErrors('schedule_slots');

        $this->assertDatabaseMissing('classrooms', ['name' => 'Fisika']);
    }

    public function test_destroy_all_can_be_scoped_to_a_teacher(): void
    {
        $manager = User::factory()->scheduleManager()->create();
        $first = User::factory()->teacher()->create();
        $second = User::factory()->teacher()->create();

        Classroom::create([
            'teacher_id' => $first->id,
            'name' => 'Matematika',
            'class_code' => '10-RPL',
            'code' => 'MTK10RPL',
        ]);

        Classroom::create([
            'teacher_id' => $second->id,
            'name' => 'Fisika',
            'class_code' => '11-TKJ',
            'code' => 'FS11TKJ',
        ]);

        $this->actingAs($manager)
            ->delete(route('teacher.classrooms.destroy-all', [
                'teacher_id' => $first->id,
            ]))
            ->assertRedirect();

        $this->assertDatabaseMissing('classrooms', ['teacher_id' => $first->id]);
        $this->assertDatabaseHas('classrooms', ['teacher_id' => $second->id]);
    }
}
