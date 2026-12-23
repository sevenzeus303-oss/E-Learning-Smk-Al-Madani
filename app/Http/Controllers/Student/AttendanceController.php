<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $classCodes = $user->enrolledClassrooms()
            ->whereNotNull('classrooms.class_code')
            ->distinct()
            ->pluck('classrooms.class_code');

        $firstClassCode = $classCodes->first();
        $classCode = is_string($firstClassCode) ? $firstClassCode : null;

        $sessions = AttendanceSession::query()
            ->whereIn('class_code', $classCodes)
            ->with(['classroom:id,name,subject', 'teacher:id,name'])
            ->latest('session_date')
            ->latest('id')
            ->get();

        $recordsBySession = AttendanceRecord::query()
            ->where('student_id', $user->id)
            ->whereIn('attendance_session_id', $sessions->pluck('id'))
            ->get()
            ->keyBy('attendance_session_id');

        $mapped = $sessions->map(function (AttendanceSession $session) use ($recordsBySession): array {
            $record = $recordsBySession->get($session->id);

            return [
                'id' => $session->id,
                'title' => $session->title,
                'class_code' => $session->class_code,
                'session_date' => $session->session_date->toDateString(),
                'opens_at' => $session->opens_at?->toIso8601String(),
                'closes_at' => $session->closes_at?->toIso8601String(),
                'is_open' => $session->is_open,
                'is_currently_open' => $session->isCurrentlyOpen(),
                'notes' => $session->notes,
                'classroom' => $session->classroom,
                'teacher' => $session->teacher,
                'my_record' => $record ? [
                    'id' => $record->id,
                    'status' => $record->status->value,
                    'marked_by' => $record->marked_by,
                    'notes' => $record->notes,
                    'checked_in_at' => $record->checked_in_at?->toIso8601String(),
                ] : null,
            ];
        });

        $todayString = now()->toDateString();
        $todaySession = $mapped->first(
            fn (array $item): bool => $item['session_date'] === $todayString,
        );

        return Inertia::render('student/attendance/index', [
            'classCode' => $classCode,
            'todaySession' => $todaySession,
            'historySessions' => $mapped->values(),
        ]);
    }
}
