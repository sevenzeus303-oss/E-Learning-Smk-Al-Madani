<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreClassroomRequest;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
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

        $classrooms = $user->taughtClassrooms()
            ->with('teacher:id,name')
            ->withCount([
                'students',
                'attendanceSessions',
                'attendanceSessions as open_sessions_count' => fn ($q) => $q->where('is_open', true),
                'assignments',
                'quizzes',
            ])
            ->latest()
            ->get();

        return Inertia::render('teacher/classrooms/index', [
            'classrooms' => $classrooms,
            'todayDay' => Classroom::currentIndonesianDay(),
        ]);
    }

    public function store(StoreClassroomRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validated();

        $classroom = Classroom::create([
            'teacher_id' => $user->id,
            'name' => $validated['name'],
            'subject' => $validated['subject'] ?? null,
            'class_code' => $validated['class_code'] ?? null,
            'course_code' => $validated['course_code'] ?? null,
            'credits' => $validated['credits'] ?? 3,
            'room' => $validated['room'] ?? 'EL1-P1',
            'day_of_week' => $validated['day_of_week'] ?? Classroom::currentIndonesianDay(),
            'start_time' => $validated['start_time'] ?? '08:00',
            'end_time' => $validated['end_time'] ?? '10:30',
            'description' => $validated['description'] ?? null,
            'code' => Classroom::generateUniqueCode(),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Kelas \"{$classroom->name}\" berhasil dibuat.",
        ]);

        return to_route('teacher.classrooms.show', $classroom);
    }

    public function show(Classroom $classroom): Response
    {
        Gate::authorize('view', $classroom);

        $classroom->load([
            'students' => fn ($q) => $q->select('users.id', 'users.name', 'users.email', 'users.identity_number')->orderBy('users.name'),
            'attendanceSessions' => fn ($q) => $q->withCount('records')->latest('session_date')->latest('id'),
            'assignments' => fn ($q) => $q->withCount('submissions')->latest(),
            'quizzes' => fn ($q) => $q->withCount(['questions', 'attempts'])->latest(),
        ]);

        return Inertia::render('teacher/classrooms/show', [
            'classroom' => $classroom,
        ]);
    }

    public function update(StoreClassroomRequest $request, Classroom $classroom): RedirectResponse
    {
        Gate::authorize('update', $classroom);

        $classroom->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Informasi kelas berhasil diperbarui.',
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
