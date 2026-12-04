<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Student\SubmitQuizRequest;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizQuestion;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $classroomIds = $user->enrolledClassrooms()->pluck('classrooms.id');

        $quizzes = Quiz::query()
            ->whereIn('classroom_id', $classroomIds)
            ->where('is_published', true)
            ->with(['classroom:id,name,class_code,subject', 'teacher:id,name'])
            ->withCount('questions')
            ->latest()
            ->get();

        $attemptsByQuiz = QuizAttempt::query()
            ->where('student_id', $user->id)
            ->whereIn('quiz_id', $quizzes->pluck('id'))
            ->get()
            ->keyBy('quiz_id');

        $payload = $quizzes->map(function (Quiz $quiz) use ($attemptsByQuiz): array {
            $attempt = $attemptsByQuiz->get($quiz->id);

            return [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'description' => $quiz->description,
                'duration_minutes' => $quiz->duration_minutes,
                'due_at' => $quiz->due_at?->toIso8601String(),
                'is_past_due' => $quiz->isPastDue(),
                'questions_count' => $quiz->questions_count ?? 0,
                'classroom' => $quiz->classroom,
                'teacher' => $quiz->teacher,
                'my_attempt' => $attempt ? [
                    'id' => $attempt->id,
                    'score' => $attempt->score,
                    'max_score' => $attempt->max_score,
                    'correct_count' => $attempt->correct_count,
                    'total_questions' => $attempt->total_questions,
                    'submitted_at' => $attempt->submitted_at->toIso8601String(),
                ] : null,
            ];
        });

        return Inertia::render('student/quizzes/index', [
            'quizzes' => $payload,
        ]);
    }

    public function show(Request $request, Quiz $quiz): Response
    {
        Gate::authorize('view', $quiz);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $quiz->load(['classroom:id,name,class_code,subject', 'teacher:id,name', 'questions']);

        $attempt = QuizAttempt::query()
            ->where('quiz_id', $quiz->id)
            ->where('student_id', $user->id)
            ->first();

        $questionsPayload = $quiz->questions->map(function (QuizQuestion $question) use ($attempt): array {
            return [
                'id' => $question->id,
                'question_text' => $question->question_text,
                'option_a' => $question->option_a,
                'option_b' => $question->option_b,
                'option_c' => $question->option_c,
                'option_d' => $question->option_d,
                'points' => $question->points,
                'correct_option' => $attempt !== null ? $question->correct_option : null,
            ];
        });

        return Inertia::render('student/quizzes/show', [
            'quiz' => [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'description' => $quiz->description,
                'duration_minutes' => $quiz->duration_minutes,
                'due_at' => $quiz->due_at?->toIso8601String(),
                'is_past_due' => $quiz->isPastDue(),
                'classroom' => $quiz->classroom,
                'teacher' => $quiz->teacher,
                'questions' => $questionsPayload,
            ],
            'attempt' => $attempt ? [
                'id' => $attempt->id,
                'answers' => $attempt->answers,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'correct_count' => $attempt->correct_count,
                'total_questions' => $attempt->total_questions,
                'submitted_at' => $attempt->submitted_at->toIso8601String(),
            ] : null,
        ]);
    }

    public function submit(SubmitQuizRequest $request, Quiz $quiz): RedirectResponse
    {
        Gate::authorize('attempt', $quiz);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        if ($quiz->isPastDue()) {
            throw ValidationException::withMessages([
                'answers' => 'Batas waktu pengerjaan kuis ini sudah berakhir.',
            ]);
        }

        $alreadyAttempted = QuizAttempt::query()
            ->where('quiz_id', $quiz->id)
            ->where('student_id', $user->id)
            ->exists();

        if ($alreadyAttempted) {
            throw ValidationException::withMessages([
                'answers' => 'Anda sudah mengerjakan kuis ini sebelumnya.',
            ]);
        }

        $quiz->load('questions');
        $rawAnswers = (array) $request->validated('answers');

        $earnedPoints = 0;
        $totalPoints = 0;
        $correctCount = 0;
        $normalizedAnswers = [];

        foreach ($quiz->questions as $question) {
            $key = (string) $question->id;
            $selected = isset($rawAnswers[$key]) ? strtolower((string) $rawAnswers[$key]) : '';
            $normalizedAnswers[$key] = $selected;
            $totalPoints += $question->points;

            if ($selected !== '' && $selected === strtolower($question->correct_option)) {
                $earnedPoints += $question->points;
                $correctCount++;
            }
        }

        $normalizedScore = $totalPoints > 0
            ? (int) round(($earnedPoints / $totalPoints) * 100)
            : 0;

        QuizAttempt::create([
            'quiz_id' => $quiz->id,
            'student_id' => $user->id,
            'answers' => $normalizedAnswers,
            'score' => $normalizedScore,
            'max_score' => 100,
            'correct_count' => $correctCount,
            'total_questions' => $quiz->questions->count(),
            'submitted_at' => now(),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Kuis berhasil dikirim! Nilai Anda: {$normalizedScore}/100.",
        ]);

        return back();
    }
}

