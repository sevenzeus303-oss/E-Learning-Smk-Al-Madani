<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\MarkAttendanceRequest;
use App\Http\Requests\Teacher\StoreAttendanceSessionRequest;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $sessions = AttendanceSession::query()
            ->where('teacher_id', $user->id)
            ->with(['classroom' => fn ($q) => $q->select('id', 'name', 'subject')->withCount('students')])
            ->withCount('records')
            ->latest('session_date')
            ->latest('id')
            ->get();

        $classrooms = $user->taughtClassrooms()
            ->select('id', 'name', 'subject', 'class_code', 'day_of_week', 'start_time', 'end_time')
            ->orderBy('name')
            ->get();

        return Inertia::render('teacher/attendance/index', [
            'sessions' => $sessions,
            'classrooms' => $classrooms,
        ]);
    }

    public function store(StoreAttendanceSessionRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validated();

        $session = AttendanceSession::create([
            'classroom_id' => $validated['classroom_id'],
            'teacher_id' => $user->id,
            'title' => $validated['title'],
            'session_date' => $validated['session_date'],
            'opens_at' => $validated['opens_at'] ?? null,
            'closes_at' => $validated['closes_at'] ?? null,
            'is_open' => $validated['is_open'] ?? true,
            'notes' => $validated['notes'] ?? null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Sesi absensi berhasil dibuat.',
        ]);

        return to_route('teacher.attendance.show', $session);
    }

    public function show(AttendanceSession $attendanceSession): Response
    {
        Gate::authorize('view', $attendanceSession);

        $attendanceSession->load('classroom:id,name,subject,code');

        $students = $attendanceSession->classroom
            ->students()
            ->select('users.id', 'users.name', 'users.email', 'users.identity_number')
            ->orderBy('users.name')
            ->get();

        $recordsByStudent = $attendanceSession->records()
            ->get()
            ->keyBy('student_id');

        $roster = $students->map(function (User $student) use ($recordsByStudent): array {
            $record = $recordsByStudent->get($student->id);

            return [
                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'identity_number' => $student->identity_number,
                ],
                'record' => $record ? [
                    'id' => $record->id,
                    'status' => $record->status->value,
                    'marked_by' => $record->marked_by,
                    'notes' => $record->notes,
                    'checked_in_at' => $record->checked_in_at?->toIso8601String(),
                ] : null,
            ];
        });

        return Inertia::render('teacher/attendance/show', [
            'session' => [
                'id' => $attendanceSession->id,
                'title' => $attendanceSession->title,
                'session_date' => $attendanceSession->session_date->toDateString(),
                'opens_at' => $attendanceSession->opens_at?->toIso8601String(),
                'closes_at' => $attendanceSession->closes_at?->toIso8601String(),
                'is_open' => $attendanceSession->is_open,
                'is_currently_open' => $attendanceSession->isCurrentlyOpen(),
                'notes' => $attendanceSession->notes,
                'classroom' => $attendanceSession->classroom,
            ],
            'roster' => $roster,
        ]);
    }

    public function toggle(AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('update', $attendanceSession);

        $attendanceSession->update([
            'is_open' => ! $attendanceSession->is_open,
        ]);

        $statusLabel = $attendanceSession->is_open ? 'dibuka' : 'ditutup';

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Sesi absensi berhasil {$statusLabel}.",
        ]);

        return back();
    }

    public function mark(MarkAttendanceRequest $request, AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('update', $attendanceSession);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $enrolledStudentIds = $attendanceSession->classroom
            ->students()
            ->pluck('users.id')
            ->all();

        $validated = $request->validated();

        foreach ($validated['records'] as $item) {
            $studentId = (int) $item['student_id'];
            if (! in_array($studentId, $enrolledStudentIds, true)) {
                continue;
            }

            AttendanceRecord::updateOrCreate(
                [
                    'attendance_session_id' => $attendanceSession->id,
                    'student_id' => $studentId,
                ],
                [
                    'status' => $item['status'],
                    'marked_by' => 'teacher',
                    'marked_by_user_id' => $user->id,
                    'notes' => $item['notes'] ?? null,
                    'checked_in_at' => now(),
                ],
            );
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Data absensi siswa berhasil disimpan.',
        ]);

        return back();
    }

    public function destroy(AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('delete', $attendanceSession);

        $attendanceSession->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Sesi absensi berhasil dihapus.',
        ]);

        return to_route('teacher.attendance.index');
    }
}
