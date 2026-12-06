<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Material;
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
            ->with('teacher:id,name')
            ->select(
                'classrooms.id',
                'classrooms.teacher_id',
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

        $classroom = $requestedId !== null
            ? $enrolledClassrooms->firstWhere('id', $requestedId)
            : $enrolledClassrooms->first();

        if ($classroom !== null) {
            Gate::authorize('view', $classroom);
        }

        $materials = collect();

        if ($classroom !== null) {
            $siblingIds = $enrolledClassrooms
                ->filter(fn (Classroom $item): bool => $item->name === $classroom->name
                    && $item->class_code === $classroom->class_code
                    && $item->teacher_id === $classroom->teacher_id)
                ->pluck('id');

            $materials = Material::query()
                ->whereIn('classroom_id', $siblingIds)
                ->with('teacher:id,name')
                ->latest()
                ->get();
        }

        return Inertia::render('student/materials/index', [
            'classroom' => $classroom,
            'materials' => $materials,
        ]);
    }
}
