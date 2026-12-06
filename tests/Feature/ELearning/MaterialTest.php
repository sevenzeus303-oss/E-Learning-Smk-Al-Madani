<?php

namespace Tests\Feature\ELearning;

use App\Models\Classroom;
use App\Models\Material;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MaterialTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_teacher_can_upload_material_and_student_can_view_and_download(): void
    {
        Storage::fake('local');

        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Pemrograman Web',
            'code' => 'PWEB10',
        ]);
        $classroom->students()->attach($student->id);

        $file = UploadedFile::fake()->create('modul-1.pdf', 200, 'application/pdf');

        $this->actingAs($teacher)
            ->post(route('teacher.materials.store'), [
                'classroom_id' => $classroom->id,
                'title' => 'Modul 1 - Pengenalan HTML',
                'description' => 'Pelajari dasar-dasar HTML.',
                'link_url' => 'https://example.com/modul-1',
                'file' => $file,
            ])
            ->assertSessionHasNoErrors();

        $material = Material::query()->where('classroom_id', $classroom->id)->firstOrFail();

        $this->assertSame($teacher->id, $material->teacher_id);
        $this->assertNotNull($material->file_path);
        Storage::disk('local')->assertExists($material->file_path);

        $this->actingAs($teacher)
            ->get(route('teacher.materials.index', ['classroom_id' => $classroom->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/materials/index')
                ->has('materials', 1)
            );

        $this->actingAs($student)
            ->get(route('student.materials.index', ['classroom_id' => $classroom->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student/materials/index')
                ->has('materials', 1)
            );

        $this->actingAs($student)
            ->get(route('materials.download', $material))
            ->assertOk();
    }

    public function test_teacher_can_delete_material_and_file_is_removed(): void
    {
        Storage::fake('local');

        $teacher = User::factory()->teacher()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Basis Data',
            'code' => 'BD10',
        ]);

        $file = UploadedFile::fake()->create('materi.pdf', 100, 'application/pdf');
        $filePath = $file->store('materials', 'local');

        $material = Material::create([
            'classroom_id' => $classroom->id,
            'teacher_id' => $teacher->id,
            'title' => 'Materi Normalisasi',
            'description' => null,
            'file_path' => $filePath,
            'file_name' => 'materi.pdf',
            'link_url' => null,
        ]);

        $this->actingAs($teacher)
            ->delete(route('teacher.materials.destroy', $material))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('materials', ['id' => $material->id]);
        Storage::disk('local')->assertMissing($filePath);
    }

    public function test_outsider_cannot_view_or_download_material(): void
    {
        Storage::fake('local');

        $teacher = User::factory()->teacher()->create();
        $outsider = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Jaringan Komputer',
            'code' => 'JK10',
        ]);

        $file = UploadedFile::fake()->create('materi.pdf', 100, 'application/pdf');
        $filePath = $file->store('materials', 'local');

        $material = Material::create([
            'classroom_id' => $classroom->id,
            'teacher_id' => $teacher->id,
            'title' => 'Materi Topologi',
            'description' => null,
            'file_path' => $filePath,
            'file_name' => 'materi.pdf',
            'link_url' => null,
        ]);

        $this->actingAs($outsider)
            ->get(route('student.materials.index', ['classroom_id' => $classroom->id]))
            ->assertNotFound();

        $this->actingAs($outsider)
            ->get(route('materials.download', $material))
            ->assertForbidden();
    }

    public function test_teacher_cannot_upload_material_to_another_teachers_classroom(): void
    {
        Storage::fake('local');

        $owner = User::factory()->teacher()->create();
        $otherTeacher = User::factory()->teacher()->create();

        $classroom = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Matematika',
            'code' => 'MTK10',
        ]);

        $this->actingAs($otherTeacher)
            ->post(route('teacher.materials.store'), [
                'classroom_id' => $classroom->id,
                'title' => 'Materi Palsu',
            ])
            ->assertSessionHasErrors('classroom_id');

        $this->assertDatabaseCount('materials', 0);
    }

    public function test_other_teacher_cannot_delete_material(): void
    {
        Storage::fake('local');

        $owner = User::factory()->teacher()->create();
        $otherTeacher = User::factory()->teacher()->create();

        $classroom = Classroom::create([
            'teacher_id' => $owner->id,
            'name' => 'Fisika',
            'code' => 'FS10',
        ]);

        $material = Material::create([
            'classroom_id' => $classroom->id,
            'teacher_id' => $owner->id,
            'title' => 'Materi Gerak',
            'description' => null,
            'file_path' => null,
            'file_name' => null,
            'link_url' => 'https://example.com/gerak',
        ]);

        $this->actingAs($otherTeacher)
            ->delete(route('teacher.materials.destroy', $material))
            ->assertForbidden();
    }

    public function test_materials_are_scoped_to_clicked_subject_across_weekly_slots(): void
    {
        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $mondaySlot = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'DDPK',
            'class_code' => '10-RPL',
            'code' => '10RPL-MON',
            'day_of_week' => 'Senin',
        ]);
        $tuesdaySlot = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'DDPK',
            'class_code' => '10-RPL',
            'code' => '10RPL-TUE',
            'day_of_week' => 'Selasa',
        ]);
        $otherSubject = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'MULOK',
            'class_code' => '10-RPL',
            'code' => '10RPL-MUL',
            'day_of_week' => 'Jumat',
        ]);

        $student->enrolledClassrooms()->attach([
            $mondaySlot->id,
            $tuesdaySlot->id,
            $otherSubject->id,
        ]);

        Material::create([
            'classroom_id' => $mondaySlot->id,
            'teacher_id' => $teacher->id,
            'title' => 'Modul DDPK',
        ]);
        Material::create([
            'classroom_id' => $otherSubject->id,
            'teacher_id' => $teacher->id,
            'title' => 'Modul MULOK',
        ]);

        $this->actingAs($student)
            ->get(route('student.materials.index', ['classroom_id' => $tuesdaySlot->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student/materials/index')
                ->where('classroom.name', 'DDPK')
                ->has('materials', 1)
                ->where('materials.0.title', 'Modul DDPK')
            );

        $this->actingAs($student)
            ->get(route('student.materials.index', ['classroom_id' => $otherSubject->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student/materials/index')
                ->where('classroom.name', 'MULOK')
                ->has('materials', 1)
                ->where('materials.0.title', 'Modul MULOK')
            );
    }
}
