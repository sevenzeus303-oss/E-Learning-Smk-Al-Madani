<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Student\SubmitAssignmentRequest;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AssignmentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $classroomIds = $user->enrolledClassrooms()->pluck('classrooms.id');

        $assignments = Assignment::query()
            ->whereIn('classroom_id', $classroomIds)
            ->where('is_published', true)
            ->with(['classroom:id,name,subject', 'teacher:id,name'])
            ->orderByRaw('due_at IS NULL, due_at ASC')
            ->latest()
            ->get();

        $submissionsByAssignment = AssignmentSubmission::query()
            ->where('student_id', $user->id)
            ->whereIn('assignment_id', $assignments->pluck('id'))
            ->get()
            ->keyBy('assignment_id');

        $payload = $assignments->map(function (Assignment $assignment) use ($submissionsByAssignment): array {
            $submission = $submissionsByAssignment->get($assignment->id);

            return [
                'id' => $assignment->id,
                'title' => $assignment->title,
                'description' => $assignment->description,
                'due_at' => $assignment->due_at?->toIso8601String(),
                'max_score' => $assignment->max_score,
                'submission_type' => $assignment->submission_type,
                'allow_late_submission' => $assignment->allow_late_submission,
                'is_past_due' => $assignment->isPastDue(),
                'classroom' => $assignment->classroom,
                'teacher' => $assignment->teacher,
                'my_submission' => $submission ? [
                    'id' => $submission->id,
                    'submitted_at' => $submission->submitted_at->toIso8601String(),
                    'is_late' => $submission->is_late,
                    'score' => $submission->score,
                    'graded_at' => $submission->graded_at?->toIso8601String(),
                ] : null,
            ];
        });

        return Inertia::render('student/assignments/index', [
            'assignments' => $payload,
        ]);
    }

    public function show(Request $request, Assignment $assignment): Response
    {
        Gate::authorize('view', $assignment);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $assignment->load(['classroom:id,name,subject', 'teacher:id,name']);

        $submission = AssignmentSubmission::query()
            ->where('assignment_id', $assignment->id)
            ->where('student_id', $user->id)
            ->first();

        return Inertia::render('student/assignments/show', [
            'assignment' => [
                'id' => $assignment->id,
                'title' => $assignment->title,
                'description' => $assignment->description,
                'attachment_name' => $assignment->attachment_name,
                'due_at' => $assignment->due_at?->toIso8601String(),
                'max_score' => $assignment->max_score,
                'submission_type' => $assignment->submission_type,
                'allow_late_submission' => $assignment->allow_late_submission,
                'is_past_due' => $assignment->isPastDue(),
                'classroom' => $assignment->classroom,
                'teacher' => $assignment->teacher,
            ],
            'submission' => $submission ? [
                'id' => $submission->id,
                'answer_text' => $submission->answer_text,
                'external_url' => $submission->external_url,
                'file_name' => $submission->file_name,
                'file_size' => $submission->file_size,
                'submitted_at' => $submission->submitted_at->toIso8601String(),
                'is_late' => $submission->is_late,
                'score' => $submission->score,
                'feedback' => $submission->feedback,
                'graded_at' => $submission->graded_at?->toIso8601String(),
            ] : null,
        ]);
    }

    public function submit(SubmitAssignmentRequest $request, Assignment $assignment): RedirectResponse
    {
        Gate::authorize('submit', $assignment);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $isLate = $assignment->isPastDue();
        if ($isLate && ! $assignment->allow_late_submission) {
            throw ValidationException::withMessages([
                'answer_text' => 'Batas waktu pengumpulan tugas sudah berakhir dan tugas ini tidak menerima pengumpulan terlambat.',
            ]);
        }

        $existing = AssignmentSubmission::query()
            ->where('assignment_id', $assignment->id)
            ->where('student_id', $user->id)
            ->first();

        if ($existing !== null && $existing->graded_at !== null) {
            throw ValidationException::withMessages([
                'answer_text' => 'Tugas ini sudah dinilai oleh guru dan tidak dapat diubah lagi.',
            ]);
        }

        $validated = $request->validated();

        $filePath = $existing?->file_path;
        $fileName = $existing?->file_name;
        $fileSize = $existing?->file_size;

        if ($request->hasFile('file')) {
            if ($filePath !== null) {
                Storage::disk('local')->delete($filePath);
            }
            /** @var UploadedFile $file */
            $file = $request->file('file');
            $filePath = $file->store('submissions', 'local');
            $fileName = $file->getClientOriginalName();
            $fileSize = $file->getSize();
        }

        AssignmentSubmission::updateOrCreate(
            [
                'assignment_id' => $assignment->id,
                'student_id' => $user->id,
            ],
            [
                'answer_text' => $validated['answer_text'] ?? null,
                'external_url' => $validated['external_url'] ?? null,
                'file_path' => $filePath,
                'file_name' => $fileName,
                'file_size' => $fileSize,
                'submitted_at' => now(),
                'is_late' => $isLate,
            ],
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $existing ? 'Pengumpulan tugas berhasil diperbarui.' : 'Tugas berhasil dikirim.',
        ]);

        return back();
    }
}
