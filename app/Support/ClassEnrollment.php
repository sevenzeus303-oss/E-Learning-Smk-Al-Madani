<?php

namespace App\Support;

use App\Enums\UserRole;
use App\Models\Classroom;
use App\Models\User;

class ClassEnrollment
{
    /**
     * Enroll a student in every subject classroom that belongs to their class.
     */
    public static function syncStudent(User $student, ?string $classCode): void
    {
        if (! $student->isStudent()) {
            return;
        }

        $classroomIds = $classCode === null || trim($classCode) === ''
            ? []
            : Classroom::query()
                ->where('class_code', $classCode)
                ->pluck('id')
                ->all();

        $student->enrolledClassrooms()->sync($classroomIds);
    }

    /**
     * Enroll every student of a class group into a newly created classroom.
     */
    public static function attachClassStudents(Classroom $classroom): void
    {
        $classCode = $classroom->class_code;

        if ($classCode === null || trim($classCode) === '') {
            return;
        }

        $studentIds = User::query()
            ->where('role', UserRole::Student)
            ->whereHas('enrolledClassrooms', function ($query) use ($classCode, $classroom): void {
                $query->where('classrooms.class_code', $classCode)
                    ->where('classrooms.id', '!=', $classroom->id);
            })
            ->pluck('id')
            ->all();

        $classroom->students()->syncWithoutDetaching($studentIds);
    }

    /**
     * Replace the classroom's student list with students of its (new) class.
     */
    public static function syncClassStudents(Classroom $classroom): void
    {
        $classCode = $classroom->class_code;

        if ($classCode === null || trim($classCode) === '') {
            $classroom->students()->detach();

            return;
        }

        $studentIds = User::query()
            ->where('role', UserRole::Student)
            ->whereHas('enrolledClassrooms', function ($query) use ($classCode, $classroom): void {
                $query->where('classrooms.class_code', $classCode)
                    ->where('classrooms.id', '!=', $classroom->id);
            })
            ->pluck('id')
            ->all();

        $classroom->students()->sync($studentIds);
    }
}
