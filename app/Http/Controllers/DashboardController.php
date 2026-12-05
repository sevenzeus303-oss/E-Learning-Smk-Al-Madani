<?php

namespace App\Http\Controllers;

use App\Enums\AttendanceStatus;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        if ($user->isTeacher()) {
            $classrooms = ($user->isScheduleManager()
                    ? Classroom::query()
                    : $user->taughtClassrooms())
                ->withCount([
                    'students',
                    'attendanceSessions',
                    'attendanceSessions as open_sessions_count' => fn ($q) => $q->where('is_open', true),
                    'assignments',
                ])
                ->latest()
                ->get();

            $classCodes = $classrooms->pluck('class_code')->filter()->unique();

            $totalStudents = $classrooms->sum('students_count');
            $openSessionsCount = AttendanceSession::query()
                ->whereIn('class_code', $classCodes)
                ->where('is_open', true)
                ->count();
            $pendingGradingCount = AssignmentSubmission::query()
                ->whereHas('assignment', fn ($q) => $q->where('teacher_id', $user->id))
                ->whereNull('graded_at')
                ->count();

            $recentSessions = AttendanceSession::query()
                ->whereIn('class_code', $classCodes)
                ->with(['classroom:id,name,subject'])
                ->withCount('records')
                ->latest('session_date')
                ->latest('id')
                ->limit(5)
                ->get();

            $recentAssignments = Assignment::query()
                ->where('teacher_id', $user->id)
                ->with(['classroom:id,name,subject'])
                ->withCount('submissions')
                ->latest()
                ->limit(5)
                ->get();

            return Inertia::render('dashboard', [
                'role' => 'teacher',
                'stats' => [
                    'classrooms_count' => $classrooms->count(),
                    'students_count' => $totalStudents,
                    'open_sessions_count' => $openSessionsCount,
                    'pending_grading_count' => $pendingGradingCount,
                ],
                'classrooms' => $classrooms,
                'recentSessions' => $recentSessions,
                'recentAssignments' => $recentAssignments,
            ]);
        }

        $enrolledClassrooms = $user->enrolledClassrooms()
            ->with('teacher:id,name')
            ->withCount([
                'assignments' => fn ($q) => $q->where('is_published', true),
                'attendanceSessions as open_sessions_count' => fn ($q) => $q->where('is_open', true),
            ])
            ->get();

        $classroomIds = $enrolledClassrooms->pluck('id');
        $classCodes = $enrolledClassrooms->pluck('class_code')->filter()->unique();

        $openSessions = AttendanceSession::query()
            ->whereIn('class_code', $classCodes)
            ->where('is_open', true)
            ->with(['classroom:id,name,subject'])
            ->latest('session_date')
            ->latest('id')
            ->get()
            ->filter(fn (AttendanceSession $session) => $session->isCurrentlyOpen())
            ->values();

        $studentRecordsBySession = AttendanceRecord::query()
            ->where('student_id', $user->id)
            ->whereIn('attendance_session_id', $openSessions->pluck('id'))
            ->get()
            ->keyBy('attendance_session_id');

        $openSessionsPayload = $openSessions->map(function (AttendanceSession $session) use ($studentRecordsBySession): array {
            $record = $studentRecordsBySession->get($session->id);

            return [
                'id' => $session->id,
                'title' => $session->title,
                'session_date' => $session->session_date->toDateString(),
                'closes_at' => $session->closes_at?->toIso8601String(),
                'classroom' => $session->classroom,
                'my_record' => $record,
            ];
        });

        $assignments = Assignment::query()
            ->whereIn('classroom_id', $classroomIds)
            ->where('is_published', true)
            ->with(['classroom:id,name,subject'])
            ->orderByRaw('due_at IS NULL, due_at ASC')
            ->limit(6)
            ->get();

        $submissionsByAssignment = AssignmentSubmission::query()
            ->where('student_id', $user->id)
            ->whereIn('assignment_id', $assignments->pluck('id'))
            ->get()
            ->keyBy('assignment_id');

        $assignmentsPayload = $assignments->map(function (Assignment $assignment) use ($submissionsByAssignment): array {
            return [
                'id' => $assignment->id,
                'title' => $assignment->title,
                'due_at' => $assignment->due_at?->toIso8601String(),
                'max_score' => $assignment->max_score,
                'classroom' => $assignment->classroom,
                'my_submission' => $submissionsByAssignment->get($assignment->id),
            ];
        });

        $totalSessions = AttendanceSession::query()
            ->whereIn('class_code', $classCodes)
            ->count();
        $presentCount = AttendanceRecord::query()
            ->where('student_id', $user->id)
            ->where('status', AttendanceStatus::Present->value)
            ->count();

        $totalPublishedAssignments = Assignment::query()
            ->whereIn('classroom_id', $classroomIds)
            ->where('is_published', true)
            ->count();
        $submittedCount = AssignmentSubmission::query()
            ->where('student_id', $user->id)
            ->whereHas('assignment', fn ($q) => $q->whereIn('classroom_id', $classroomIds)->where('is_published', true))
            ->count();

        return Inertia::render('dashboard', [
            'role' => 'student',
            'stats' => [
                'classrooms_count' => $enrolledClassrooms->count(),
                'attendance_present_count' => $presentCount,
                'attendance_total_count' => $totalSessions,
                'pending_assignments_count' => max(0, $totalPublishedAssignments - $submittedCount),
            ],
            'classrooms' => $enrolledClassrooms,
            'openSessions' => $openSessionsPayload,
            'upcomingAssignments' => $assignmentsPayload,
        ]);
    }
}
