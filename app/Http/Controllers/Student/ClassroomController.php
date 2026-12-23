<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\User;
use App\Support\WeeklySchedule;
use Illuminate\Http\Request;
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
            ->orderBy('name')
            ->get();

        $firstClassCode = $classrooms
            ->pluck('class_code')
            ->filter()
            ->first();

        $classCode = is_string($firstClassCode) ? $firstClassCode : null;

        return Inertia::render('student/classrooms/index', [
            'classrooms' => $classrooms,
            'classCode' => $classCode,
            'homeroomTeacher' => $classCode !== null
                ? User::query()->where('homeroom_class_code', $classCode)->value('name')
                : null,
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
}
