<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreClassroomRequest;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use App\Support\ClassEnrollment;
use App\Support\ClassGroup;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ClassroomController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $isScheduleManager = $user->isScheduleManager();

        $validated = $request->validate([
            'teacher_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', UserRole::Teacher->value),
            ],
        ]);

        $selectedTeacherId = isset($validated['teacher_id'])
            ? (int) $validated['teacher_id']
            : null;

        $classrooms = $isScheduleManager
            ? Classroom::query()
            : $user->taughtClassrooms();

        if ($isScheduleManager && $selectedTeacherId !== null) {
            $classrooms->where('teacher_id', $selectedTeacherId);
        }

        $classrooms = $classrooms
            ->with('teacher:id,name')
            ->withCount([
                'students',
                'attendanceSessions',
                'attendanceSessions as open_sessions_count' => fn ($q) => $q->where('is_open', true),
            ])
            ->latest()
            ->get();

        return Inertia::render('teacher/classrooms/index', [
            'classrooms' => $classrooms,
            'todayDay' => Classroom::currentIndonesianDay(),
            'canManageAllClasses' => $user->isAttendanceCoordinator(),
            'isScheduleManager' => $isScheduleManager,
            'selectedTeacherId' => $isScheduleManager ? $selectedTeacherId : null,
            'teachers' => $isScheduleManager
                ? User::query()
                    ->where('role', UserRole::Teacher)
                    ->orderBy('name')
                    ->get(['id', 'name'])
                : [],
            'classGroups' => $isScheduleManager ? ClassGroup::all() : [],
        ]);
    }

    public function store(StoreClassroomRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        abort_unless(
            $user->isScheduleManager(),
            403,
            'Hanya pengelola jadwal yang dapat membuat jadwal kelas.',
        );

        $validated = $request->validated();

        $teacherId = (int) $validated['teacher_id'];

        $scheduleSlots = $validated['schedule_slots'] ?? [];

        if ($scheduleSlots === []) {
            $scheduleSlots = [[
                'day_of_week' => $validated['day_of_week'] ?? Classroom::currentIndonesianDay(),
                'start_time' => $validated['start_time'] ?? '08:00',
                'end_time' => $validated['end_time'] ?? '10:30',
            ]];
        }

        $firstSlot = $scheduleSlots[0];
        $classCode = $validated['class_code'] ?? null;

        $classroom = Classroom::create([
            'teacher_id' => $teacherId,
            'name' => $validated['name'],
            'subject' => $validated['subject'] ?? null,
            'class_code' => $classCode,
            'course_code' => $validated['course_code'] ?? null,
            'credits' => $validated['credits'] ?? 3,
            'room' => $classCode ? 'R. '.$classCode : ($validated['room'] ?? 'EL1-P1'),
            'day_of_week' => $firstSlot['day_of_week'],
            'start_time' => $firstSlot['start_time'],
            'end_time' => $firstSlot['end_time'],
            'schedule_slots' => $scheduleSlots,
            'description' => $validated['description'] ?? null,
            'code' => Classroom::generateUniqueCode(),
        ]);

        ClassEnrollment::attachClassStudents($classroom);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Kelas \"{$classroom->name}\" berhasil dibuat.",
        ]);

        return to_route('teacher.classrooms.show', $classroom);
    }

    public function show(Request $request, Classroom $classroom): Response
    {
        Gate::authorize('view', $classroom);

        $classroom->load([
            'students' => fn ($q) => $q->select('users.id', 'users.name', 'users.email', 'users.identity_number')->orderBy('users.name'),
        ]);

        $classroom->setRelation(
            'attendanceSessions',
            AttendanceSession::query()
                ->where('class_code', $classroom->class_code)
                ->withCount('records')
                ->latest('session_date')
                ->latest('id')
                ->get(),
        );

        return Inertia::render('teacher/classrooms/show', [
            'classroom' => $classroom,
            'canManageAttendance' => $request->user()?->isAttendanceCoordinator()
                || $classroom->teacher_id === $request->user()?->id,
        ]);
    }

    public function update(StoreClassroomRequest $request, Classroom $classroom): RedirectResponse
    {
        Gate::authorize('update', $classroom);

        $validated = $request->validated();
        $previousClassCode = $classroom->class_code;

        if (! empty($validated['schedule_slots'])) {
            $firstSlot = $validated['schedule_slots'][0];
            $validated['day_of_week'] = $firstSlot['day_of_week'];
            $validated['start_time'] = $firstSlot['start_time'];
            $validated['end_time'] = $firstSlot['end_time'];
        }

        if (! empty($validated['class_code'])) {
            $validated['room'] = 'R. '.$validated['class_code'];
        }

        $classroom->update($validated);

        if ($previousClassCode !== $classroom->class_code) {
            ClassEnrollment::syncClassStudents($classroom);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Informasi kelas berhasil diperbarui.',
        ]);

        return back();
    }

    public function destroyAll(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        abort_if(
            ! $user->isScheduleManager(),
            403,
            'Hanya pengelola jadwal yang dapat menghapus semua jadwal.',
        );

        $validated = $request->validate([
            'class_code' => ['nullable', 'string', 'max:40'],
            'teacher_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', UserRole::Teacher->value),
            ],
        ]);

        $classCode = $validated['class_code'] ?? null;
        $teacherId = isset($validated['teacher_id'])
            ? (int) $validated['teacher_id']
            : null;

        $query = Classroom::query();

        if ($classCode !== null && $classCode !== '') {
            $query->where('class_code', $classCode);
        }

        if ($teacherId !== null) {
            $query->where('teacher_id', $teacherId);
        }

        $deleted = $query->count();
        $query->delete();

        $message = $teacherId !== null
            ? 'Semua jadwal guru '
                .(User::query()->whereKey($teacherId)->value('name') ?? 'tersebut')
                .($classCode ? " untuk kelas {$classCode}" : '')
                ." ({$deleted} mapel) berhasil dihapus."
            : ($classCode
                ? "Semua jadwal kelas {$classCode} ({$deleted} mapel) berhasil dihapus."
                : "Semua jadwal mapel ({$deleted} mapel) berhasil dihapus.");

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $message,
        ]);

        return back();
    }

    public function destroy(Classroom $classroom): RedirectResponse
    {
        Gate::authorize('delete', $classroom);

        $classroom->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kelas berhasil dihapus.',
        ]);

        return to_route('teacher.classrooms.index');
    }
}
