<?php

namespace App\Http\Controllers;

use App\Enums\AttendanceStatus;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use App\Support\ClassGroup;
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
            $isCoordinator = $user->isAttendanceCoordinator();
            $isScheduleManager = $user->isScheduleManager();

            $classrooms = ($isScheduleManager || $isCoordinator
                    ? Classroom::query()
                    : $user->taughtClassrooms())
                ->latest()
                ->get();

            $classGroups = ClassGroup::forTeacher($user->id, $isCoordinator || $isScheduleManager);
            $classCodes = array_column($classGroups, 'class_code');
            $totalStudents = array_sum(array_column($classGroups, 'students_count'));

            $openSessionsCount = $classCodes === []
                ? 0
                : AttendanceSession::query()
                    ->whereIn('class_code', $classCodes)
                    ->where('is_open', true)
                    ->count();

            $todayScannedCount = $classCodes === []
                ? 0
                : AttendanceRecord::query()
                    ->where('status', AttendanceStatus::Present->value)
                    ->whereHas('session', fn ($q) => $q
                        ->whereIn('class_code', $classCodes)
                        ->whereDate('session_date', now()->toDateString()))
                    ->count();

            $recentSessions = $classCodes === []
                ? collect()
                : AttendanceSession::query()
                    ->whereIn('class_code', $classCodes)
                    ->with('teacher:id,name')
                    ->withCount('records')
                    ->latest('session_date')
                    ->latest('id')
                    ->limit(5)
                    ->get();

            return Inertia::render('dashboard', [
                'role' => 'teacher',
                'stats' => [
                    'classrooms_count' => $classrooms->count(),
                    'class_groups_count' => count($classGroups),
                    'students_count' => $totalStudents,
                    'open_sessions_count' => $openSessionsCount,
                    'today_scanned_count' => $todayScannedCount,
                ],
                'recentSessions' => $recentSessions,
            ]);
        }

        $classCodes = $user->enrolledClassrooms()
            ->whereNotNull('classrooms.class_code')
            ->distinct()
            ->pluck('classrooms.class_code');

        $firstClassCode = $classCodes->first();
        $classCode = is_string($firstClassCode) ? $firstClassCode : null;

        $sessionIds = AttendanceSession::query()
            ->whereIn('class_code', $classCodes)
            ->pluck('id');

        $records = AttendanceRecord::query()
            ->where('student_id', $user->id)
            ->whereIn('attendance_session_id', $sessionIds)
            ->get();

        $presentCount = $records
            ->filter(fn (AttendanceRecord $r): bool => $r->status === AttendanceStatus::Present)
            ->count();
        $excusedSickCount = $records
            ->filter(fn (AttendanceRecord $r): bool => in_array(
                $r->status,
                [AttendanceStatus::Excused, AttendanceStatus::Sick],
                true,
            ))
            ->count();
        $absentCount = $records
            ->filter(fn (AttendanceRecord $r): bool => $r->status === AttendanceStatus::Absent)
            ->count();

        $todaySession = AttendanceSession::query()
            ->whereIn('class_code', $classCodes)
            ->whereDate('session_date', now()->toDateString())
            ->with('teacher:id,name')
            ->latest('id')
            ->first();

        $todayRecord = $todaySession !== null
            ? AttendanceRecord::query()
                ->where('attendance_session_id', $todaySession->id)
                ->where('student_id', $user->id)
                ->first()
            : null;

        return Inertia::render('dashboard', [
            'role' => 'student',
            'classCode' => $classCode,
            'stats' => [
                'attendance_present_count' => $presentCount,
                'attendance_excused_sick_count' => $excusedSickCount,
                'attendance_absent_count' => $absentCount,
                'attendance_total_count' => $sessionIds->count(),
            ],
            'todayStatus' => $todaySession !== null ? [
                'session_title' => $todaySession->title,
                'teacher_name' => $todaySession->teacher?->name,
                'is_open' => $todaySession->is_open,
                'status' => $todayRecord?->status->value,
                'checked_in_at' => $todayRecord?->checked_in_at?->toIso8601String(),
            ] : null,
        ]);
    }
}
