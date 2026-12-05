<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreQuizRequest;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function index(Request $request): Response
    {
        $this->ensureQuizAccess($request);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $quizzes = Quiz::query()
            ->where('teacher_id', $user->id)
            ->with(['classroom' => fn ($q) => $q->select('id', 'name', 'class_code', 'subject')->withCount('students')])
            ->withCount(['questions', 'attempts'])
            ->latest()
            ->get();

        return Inertia::render('teacher/quizzes/index', [
            'quizzes' => $quizzes,
        ]);
    }

    public function create(Request $request): Response
    {
        $this->ensureQuizAccess($request);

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

        return Inertia::render('teacher/quizzes/create', [
            'classrooms' => $classrooms,
            'defaultClassroomId' => $defaultClassroomId,
        ]);
    }

    public function store(StoreQuizRequest $request): RedirectResponse
    {
        $this->ensureQuizAccess($request);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validated();

        $quiz = DB::transaction(function () use ($validated, $user): Quiz {
            $quiz = Quiz::create([
                'classroom_id' => $validated['classroom_id'],
                'teacher_id' => $user->id,
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'duration_minutes' => $validated['duration_minutes'],
                'due_at' => $validated['due_at'] ?? null,
                'is_published' => $validated['is_published'] ?? true,
            ]);

            $questions = array_values($validated['questions']);
            $questionCount = count($questions);
            $basePoints = intdiv(100, $questionCount);
            $remainder = 100 % $questionCount;

            foreach ($questions as $index => $q) {
                QuizQuestion::create([
                    'quiz_id' => $quiz->id,
                    'question_text' => $q['question_text'],
                    'option_a' => $q['option_a'],
                    'option_b' => $q['option_b'],
                    'option_c' => $q['option_c'],
                    'option_d' => $q['option_d'],
                    'correct_option' => $q['correct_option'],
                    'points' => $basePoints + ($index < $remainder ? 1 : 0),
                    'sort_order' => $index + 1,
                ]);
            }

            return $quiz;
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kuis berhasil dibuat dan dipublikasikan.',
        ]);

        return to_route('teacher.quizzes.show', $quiz);
    }

    public function show(Request $request, Quiz $quiz): Response
    {
        $this->ensureQuizAccess($request);

        Gate::authorize('view', $quiz);

        $quiz->load([
            'classroom:id,name,class_code,subject',
            'questions',
        ]);

        $students = $quiz->classroom
            ->students()
            ->select('users.id', 'users.name', 'users.email', 'users.identity_number')
            ->orderBy('users.name')
            ->get();

        $attemptsByStudent = $quiz->attempts()
            ->get()
            ->keyBy('student_id');

        $studentAttempts = $students->map(function (User $student) use ($attemptsByStudent): array {
            $attempt = $attemptsByStudent->get($student->id);

            return [
                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'identity_number' => $student->identity_number,
                ],
                'attempt' => $attempt ? [
                    'id' => $attempt->id,
                    'score' => $attempt->score,
                    'max_score' => $attempt->max_score,
                    'correct_count' => $attempt->correct_count,
                    'total_questions' => $attempt->total_questions,
                    'submitted_at' => $attempt->submitted_at->toIso8601String(),
                ] : null,
            ];
        });

        return Inertia::render('teacher/quizzes/show', [
            'quiz' => $quiz,
            'studentAttempts' => $studentAttempts,
        ]);
    }

    public function destroy(Request $request, Quiz $quiz): RedirectResponse
    {
        $this->ensureQuizAccess($request);

        Gate::authorize('delete', $quiz);

        $quiz->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kuis berhasil dihapus.',
        ]);

        return to_route('teacher.quizzes.index');
    }

    private function ensureQuizAccess(Request $request): void
    {
        $user = $request->user();

        abort_if(
            $user?->isAttendanceCoordinator() || $user?->isScheduleManager(),
            403,
            'Fitur kuis tidak tersedia untuk akun ini.',
        );
    }
}
