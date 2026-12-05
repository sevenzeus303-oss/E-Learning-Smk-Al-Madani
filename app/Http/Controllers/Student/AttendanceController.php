<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Student\CheckInAttendanceRequest;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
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

        $sessions = AttendanceSession::query()
            ->whereIn('class_code', $classCodes)
            ->with('classroom:id,name,subject')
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
                'my_record' => $record ? [
                    'id' => $record->id,
                    'status' => $record->status->value,
                    'marked_by' => $record->marked_by,
                    'notes' => $record->notes,
                    'checked_in_at' => $record->checked_in_at?->toIso8601String(),
                ] : null,
            ];
        });

        return Inertia::render('student/attendance/index', [
            'activeSessions' => $mapped->filter(fn (array $item) => $item['is_currently_open'])->values(),
            'historySessions' => $mapped->values(),
        ]);
    }

    public function checkIn(CheckInAttendanceRequest $request, AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('checkIn', $attendanceSession);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        if (! $attendanceSession->isCurrentlyOpen()) {
            throw ValidationException::withMessages([
                'status' => 'Sesi absensi sudah ditutup atau belum dibuka.',
            ]);
        }

        $existing = AttendanceRecord::query()
            ->where('attendance_session_id', $attendanceSession->id)
            ->where('student_id', $user->id)
            ->first();

        if ($existing !== null && $existing->marked_by === 'teacher') {
            throw ValidationException::withMessages([
                'status' => 'Kehadiran Anda pada sesi ini sudah dicatat oleh guru.',
            ]);
        }

        $validated = $request->validated();

        AttendanceRecord::updateOrCreate(
            [
                'attendance_session_id' => $attendanceSession->id,
                'student_id' => $user->id,
            ],
            [
                'status' => $validated['status'],
                'marked_by' => 'student',
                'marked_by_user_id' => $user->id,
                'notes' => $validated['notes'] ?? null,
                'checked_in_at' => now(),
            ],
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Absensi Anda berhasil dicatat.',
        ]);

        return back();
    }
}
