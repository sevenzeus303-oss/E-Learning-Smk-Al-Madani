<?php

namespace Tests\Feature\ELearning;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Material;
use App\Models\User;
use Database\Seeders\DemoSiti10RplSeeder;
use Database\Seeders\SchoolDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DemoSiti10RplSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_seeder_populates_materials_assignments_and_attendance_for_bu_siti_and_10_rpl(): void
    {
        Storage::fake('local');

        $this->seed([
            SchoolDataSeeder::class,
            DemoSiti10RplSeeder::class,
        ]);

        $siti = User::query()->where('email', 'siti@smkalmadani.sch.id')->firstOrFail();
        $adia = User::query()->where('identity_number', '261755')->firstOrFail();
        $ahmad = User::query()->where('identity_number', '261756')->firstOrFail();

        $this->assertSame(4, Material::query()->where('teacher_id', $siti->id)->count());
        $this->assertSame(3, Assignment::query()->where('teacher_id', $siti->id)->count());
        $this->assertSame(5, AttendanceSession::query()->where('class_code', '10-RPL')->count());
        $this->assertSame(51, AssignmentSubmission::query()->count());
        $this->assertGreaterThanOrEqual(168, AttendanceRecord::query()->count());

        // Running a second time remains idempotent.
        $this->seed(DemoSiti10RplSeeder::class);
        $this->assertSame(4, Material::query()->where('teacher_id', $siti->id)->count());
        $this->assertSame(3, Assignment::query()->where('teacher_id', $siti->id)->count());
        $this->assertSame(5, AttendanceSession::query()->where('class_code', '10-RPL')->count());

        $material = Material::query()->where('teacher_id', $siti->id)->firstOrFail();
        $assignment = Assignment::query()->where('teacher_id', $siti->id)->firstOrFail();
        $submission = AssignmentSubmission::query()->whereNotNull('file_path')->firstOrFail();

        $this->actingAs($adia)
            ->get(route('materials.download', $material))
            ->assertOk();

        $this->actingAs($adia)
            ->get(route('assignments.attachment', $assignment))
            ->assertOk();

        $this->actingAs($siti)
            ->get(route('submissions.download', $submission))
            ->assertOk();

        $this->actingAs($ahmad)
            ->get(route('student.attendance.index'))
            ->assertOk();

        $this->actingAs($siti)
            ->get(route('teacher.attendance.index'))
            ->assertOk();
    }
}
