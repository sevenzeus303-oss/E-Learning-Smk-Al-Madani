<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use App\Support\WeeklySchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ClassroomController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $classrooms = $user->enrolledClassrooms()
            ->with('teacher:id,name')
            ->withCount([
                'students',
                'assignments' => fn ($q) => $q->where('is_published', true),
                'quizzes' => fn ($q) => $q->where('is_published', true),
                'attendanceSessions',
                'attendanceSessions as open_sessions_count' => fn ($q) => $q->where('is_open', true),
            ])
            ->orderBy('name')
            ->get();

        return Inertia::render('student/classrooms/index', [
            'classrooms' => $classrooms,
            'todayDay' => Classroom::currentIndonesianDay(),
        ]);
    }

    public function printSchedule(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $classCode = $user->enrolledClassrooms()
            ->whereNotNull('classrooms.class_code')
            ->orderBy('classrooms.class_code')
            ->value('classrooms.class_code');

        $classCode = is_string($classCode) ? $classCode : null;

        $classrooms = $classCode !== null
            ? Classroom::query()
                ->where('class_code', $classCode)
                ->with('teacher:id,name')
                ->orderBy('name')
                ->get()
            : collect();

        $startYear = now()->month >= 7 ? now()->year : now()->year - 1;

        return Inertia::render('print/student-schedule', [
            'classCode' => $classCode,
            'student' => [
                'name' => $user->name,
                'identity_number' => $user->identity_number,
            ],
            'days' => WeeklySchedule::forClassrooms($classrooms),
            'academicYear' => "{$startYear}/".($startYear + 1),
            'semester' => now()->month >= 7 ? 'Ganjil' : 'Genap',
            'printedAt' => now()->translatedFormat('d F Y'),
            'homeroomTeacher' => $classCode !== null
                ? User::query()->where('homeroom_class_code', $classCode)->value('name')
                : null,
        ]);
    }

    public function show(Request $request, Classroom $classroom): Response
    {
        Gate::authorize('view', $classroom);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $classroom->load('teacher:id,name,email');

        $sessions = AttendanceSession::query()
            ->where('class_code', $classroom->class_code)
            ->latest('session_date')
            ->latest('id')
            ->get();

        $recordsBySession = AttendanceRecord::query()
            ->where('student_id', $user->id)
            ->whereIn('attendance_session_id', $sessions->pluck('id'))
            ->get()
            ->keyBy('attendance_session_id');

        $sessionsPayload = $sessions->map(function (AttendanceSession $session) use ($recordsBySession): array {
            $record = $recordsBySession->get($session->id);

            return [
                'id' => $session->id,
                'title' => $session->title,
                'session_date' => $session->session_date->toDateString(),
                'is_open' => $session->is_open,
                'is_currently_open' => $session->isCurrentlyOpen(),
                'closes_at' => $session->closes_at?->toIso8601String(),
                'my_record' => $record ? [
                    'status' => $record->status->value,
                    'marked_by' => $record->marked_by,
                    'notes' => $record->notes,
                    'checked_in_at' => $record->checked_in_at?->toIso8601String(),
                ] : null,
            ];
        });

        return Inertia::render('student/classrooms/show', [
            'classroom' => $classroom,
            'sessions' => $sessionsPayload,
        ]);
    }
}
