<?php

namespace Tests\Feature\ELearning;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AssignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_can_create_assignment_and_student_can_submit_and_receive_grade(): void
    {
        Storage::fake('local');

        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Bahasa Indonesia X',
            'code' => 'BIND10',
        ]);
        $classroom->students()->attach($student->id);

        $soalFile = UploadedFile::fake()->create('soal.pdf', 200, 'application/pdf');

        $createResponse = $this->actingAs($teacher)->post(route('teacher.assignments.store'), [
            'classroom_id' => $classroom->id,
            'title' => 'Tugas Esai Kemerdekaan',
            'description' => 'Buat esai minimal 300 kata.',
            'due_at' => now()->addDays(3)->toDateTimeString(),
            'max_score' => 100,
            'submission_type' => 'any',
            'allow_late_submission' => true,
            'is_published' => true,
            'attachment' => $soalFile,
        ]);

        $assignment = Assignment::query()->where('classroom_id', $classroom->id)->firstOrFail();
        $createResponse->assertRedirect(route('teacher.assignments.show', $assignment));
        $this->assertNotNull($assignment->attachment_path);
        Storage::disk('local')->assertExists($assignment->attachment_path);

        // Student downloads teacher's attachment
        $this->actingAs($student)
            ->get(route('assignments.attachment', $assignment))
            ->assertOk();

        // Student submits answer with file
        $answerFile = UploadedFile::fake()->create('jawaban.pdf', 150, 'application/pdf');

        $submitResponse = $this->actingAs($student)->post(route('student.assignments.submit', $assignment), [
            'answer_text' => 'Berikut esai yang telah saya susun.',
            'file' => $answerFile,
        ]);

        $submitResponse->assertSessionHasNoErrors();

        $submission = AssignmentSubmission::query()
            ->where('assignment_id', $assignment->id)
            ->where('student_id', $student->id)
            ->firstOrFail();

        $this->assertNotNull($submission->file_path);
        Storage::disk('local')->assertExists($submission->file_path);

        // Teacher downloads student's submission file
        $this->actingAs($teacher)
            ->get(route('submissions.download', $submission))
            ->assertOk();

        // Teacher grades submission
        $gradeResponse = $this->actingAs($teacher)->post(route('teacher.submissions.grade', $submission), [
            'score' => 92,
            'feedback' => 'Struktur argumen sudah sangat baik.',
        ]);

        $gradeResponse->assertSessionHasNoErrors();

        $this->assertDatabaseHas('assignment_submissions', [
            'id' => $submission->id,
            'score' => 92,
            'feedback' => 'Struktur argumen sudah sangat baik.',
            'graded_by' => $teacher->id,
        ]);
    }

    public function test_outsider_student_cannot_view_or_submit_or_download_other_students_file(): void
    {
        Storage::fake('local');

        $teacher = User::factory()->teacher()->create();
        $student = User::factory()->student()->create();
        $outsider = User::factory()->student()->create();

        $classroom = Classroom::create([
            'teacher_id' => $teacher->id,
            'name' => 'Bahasa Inggris X',
            'code' => 'BING10',
        ]);
        $classroom->students()->attach($student->id);

        $assignment = Assignment::create([
            'classroom_id' => $classroom->id,
            'teacher_id' => $teacher->id,
            'title' => 'Reading Task',
            'description' => 'Read chapter 1.',
            'max_score' => 100,
            'submission_type' => 'any',
            'allow_late_submission' => true,
            'is_published' => true,
        ]);

        $filePath = UploadedFile::fake()->create('secret.pdf', 50)->store('submissions', 'local');
        $submission = AssignmentSubmission::create([
            'assignment_id' => $assignment->id,
            'student_id' => $student->id,
            'file_path' => $filePath,
            'file_name' => 'secret.pdf',
            'file_size' => 50,
            'submitted_at' => now(),
            'is_late' => false,
        ]);

        $this->actingAs($outsider)
            ->get(route('student.assignments.show', $assignment))
            ->assertForbidden();

        $this->actingAs($outsider)
            ->post(route('student.assignments.submit', $assignment), [
                'answer_text' => 'Attempt',
            ])
            ->assertForbidden();

        $this->actingAs($outsider)
            ->get(route('submissions.download', $submission))
            ->assertForbidden();
    }
}
