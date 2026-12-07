<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\GradeSubmissionRequest;
use App\Http\Requests\Teacher\StoreAssignmentRequest;
use App\Http\Requests\Teacher\UpdateAssignmentRequest;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\User;
use App\Support\ClassGroup;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssignmentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validate([
            'class_code' => ['nullable', 'string', 'max:50'],
            'subject' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['published', 'draft'])],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $classCode = $validated['class_code'] ?? null;
        $subject = $validated['subject'] ?? null;
        $status = $validated['status'] ?? null;
        $search = trim($validated['q'] ?? '');

        $assignments = Assignment::query()
            ->where('teacher_id', $user->id)
            ->when(
                $classCode,
                fn ($query) => $query->whereHas(
                    'classroom',
                    fn ($classroom) => $classroom->where('class_code', $classCode),
                ),
            )
            ->when(
                $subject,
                fn ($query) => $query->whereHas(
                    'classroom',
                    fn ($classroom) => $classroom->where('name', $subject),
                ),
            )
            ->when(
                $status !== null,
                fn ($query) => $query->where('is_published', $status === 'published'),
            )
            ->when(
                $search !== '',
                fn ($query) => $query->where('title', 'like', "%{$search}%"),
            )
            ->with(['classroom' => fn ($q) => $q->select('id', 'name', 'subject', 'class_code')->withCount('students')])
            ->withCount('submissions')
            ->latest()
            ->get();

        return Inertia::render('teacher/assignments/index', [
            'assignments' => $assignments,
            'classGroups' => ClassGroup::forTeacher($user->id),
            'subjects' => $user->taughtClassrooms()
                ->whereNotNull('name')
                ->orderBy('name')
                ->distinct()
                ->pluck('name')
                ->values(),
            'filters' => [
                'class_code' => $classCode,
                'subject' => $subject,
                'status' => $status,
                'q' => $search !== '' ? $search : null,
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $defaultClassroomId = $request->integer('classroom_id') ?: null;

        // A class can appear several times in the weekly schedule. Show one
        // option per subject + class group so the dropdown is not duplicated.
        $classrooms = $user->taughtClassrooms()
            ->select('id', 'name', 'subject', 'class_code', 'day_of_week', 'start_time', 'end_time')
            ->orderBy('name')
            ->get()
            ->sortByDesc(fn ($classroom) => $classroom->id === $defaultClassroomId)
            ->unique(fn ($classroom) => $classroom->name.'|'.$classroom->class_code)
            ->values();

        return Inertia::render('teacher/assignments/create', [
            'classrooms' => $classrooms,
            'defaultClassroomId' => $defaultClassroomId,
        ]);
    }

    public function store(StoreAssignmentRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validated();
        $attachmentPath = null;
        $attachmentName = null;

        if ($request->hasFile('attachment')) {
            /** @var UploadedFile $file */
            $file = $request->file('attachment');
            $attachmentPath = $file->store('assignments', 'local');
            $attachmentName = $file->getClientOriginalName();
        }

        $assignment = Assignment::create([
            'classroom_id' => $validated['classroom_id'],
            'teacher_id' => $user->id,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'due_at' => $validated['due_at'] ?? null,
            'max_score' => 100,
            'submission_type' => $validated['submission_type'],
            'allow_late_submission' => $validated['allow_late_submission'] ?? true,
            'is_published' => $validated['is_published'] ?? true,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Form tugas berhasil dibuat.',
        ]);

        return to_route('teacher.assignments.show', $assignment);
    }

    public function show(Assignment $assignment): Response
    {
        Gate::authorize('view', $assignment);

        $assignment->load('classroom:id,name,subject');

        $students = $assignment->classroom
            ->students()
            ->select('users.id', 'users.name', 'users.email', 'users.identity_number')
            ->orderBy('users.name')
            ->get();

        $submissionsByStudent = $assignment->submissions()
            ->get()
            ->keyBy('student_id');

        $studentSubmissions = $students->map(function (User $student) use ($submissionsByStudent): array {
            $submission = $submissionsByStudent->get($student->id);

            return [
                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'identity_number' => $student->identity_number,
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
            ];
        });

        return Inertia::render('teacher/assignments/show', [
            'assignment' => $assignment,
            'studentSubmissions' => $studentSubmissions,
        ]);
    }

    public function edit(Assignment $assignment): Response
    {
        Gate::authorize('update', $assignment);

        $assignment->load('classroom:id,name,subject');

        return Inertia::render('teacher/assignments/edit', [
            'assignment' => $assignment,
        ]);
    }

    public function update(UpdateAssignmentRequest $request, Assignment $assignment): RedirectResponse
    {
        Gate::authorize('update', $assignment);

        $validated = $request->validated();

        $attachmentPath = $assignment->attachment_path;
        $attachmentName = $assignment->attachment_name;

        if (($validated['remove_attachment'] ?? false) && $attachmentPath !== null) {
            Storage::disk('local')->delete($attachmentPath);
            $attachmentPath = null;
            $attachmentName = null;
        }

        if ($request->hasFile('attachment')) {
            if ($attachmentPath !== null) {
                Storage::disk('local')->delete($attachmentPath);
            }
            /** @var UploadedFile $file */
            $file = $request->file('attachment');
            $attachmentPath = $file->store('assignments', 'local');
            $attachmentName = $file->getClientOriginalName();
        }

        $assignment->update([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'due_at' => $validated['due_at'] ?? null,
            'max_score' => 100,
            'submission_type' => $validated['submission_type'],
            'allow_late_submission' => $validated['allow_late_submission'] ?? true,
            'is_published' => $validated['is_published'] ?? true,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Tugas berhasil diperbarui.',
        ]);

        return to_route('teacher.assignments.show', $assignment);
    }

    public function destroy(Assignment $assignment): RedirectResponse
    {
        Gate::authorize('delete', $assignment);

        if ($assignment->attachment_path !== null) {
            Storage::disk('local')->delete($assignment->attachment_path);
        }

        foreach ($assignment->submissions as $submission) {
            if ($submission->file_path !== null) {
                Storage::disk('local')->delete($submission->file_path);
            }
        }

        $assignment->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Tugas berhasil dihapus.',
        ]);

        return to_route('teacher.assignments.index');
    }

    public function grade(GradeSubmissionRequest $request, AssignmentSubmission $submission): RedirectResponse
    {
        Gate::authorize('grade', $submission);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validated();

        $submission->update([
            'score' => $validated['score'],
            'feedback' => $validated['feedback'] ?? null,
            'graded_at' => now(),
            'graded_by' => $user->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Nilai dan feedback berhasil disimpan.',
        ]);

        return back();
    }
}
