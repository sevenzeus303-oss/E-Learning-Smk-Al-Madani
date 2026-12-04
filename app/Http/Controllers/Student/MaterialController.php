<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MaterialController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $enrolledClassrooms = $user->enrolledClassrooms()
            ->select(
                'classrooms.id',
                'classrooms.name',
                'classrooms.subject',
                'classrooms.class_code',
                'classrooms.day_of_week',
                'classrooms.start_time',
                'classrooms.end_time',
            )
            ->orderBy('classrooms.name')
            ->get();

        $requestedId = $request->integer('classroom_id') ?: null;

        if ($requestedId !== null && ! $enrolledClassrooms->contains('id', $requestedId)) {
            abort(404);
        }

        $classrooms = $enrolledClassrooms
            ->sortByDesc(fn (Classroom $classroom) => $classroom->id === $requestedId)
            ->unique(fn (Classroom $classroom) => $classroom->name.'|'.$classroom->class_code)
            ->values();

        $classroom = $requestedId !== null
            ? $classrooms->firstWhere('id', $requestedId)
            : $classrooms->first();

        if ($classroom !== null) {
            Gate::authorize('view', $classroom);
        }

        $materials = $classroom
            ? $classroom->materials()->with('teacher:id,name')->latest()->get()
            : collect();

        return Inertia::render('student/materials/index', [
            'classrooms' => $classrooms,
            'selectedClassroomId' => $classroom?->id,
            'materials' => $materials,
        ]);
    }
}
