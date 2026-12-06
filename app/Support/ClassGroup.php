<?php

namespace App\Support;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ClassGroup
{
    /**
     * Students who belong to a class group (e.g. "10-RPL"). A student can be
     * enrolled in several subject classrooms, so we query the distinct users
     * that share the same class code.
     *
     * @return Collection<int, User>
     */
    public static function students(string $classCode): Collection
    {
        return User::query()
            ->whereHas('enrolledClassrooms', fn ($query) => $query->where('classrooms.class_code', $classCode))
            ->select('users.id', 'users.name', 'users.email', 'users.identity_number')
            ->orderBy('users.name')
            ->get();
    }

    /**
     * @return array<int, array{class_code: string, students_count: int}>
     */
    public static function forTeacher(int $teacherId, bool $allClasses = false): array
    {
        if ($allClasses) {
            return self::all();
        }

        $classCodes = Classroom::query()
            ->where('teacher_id', $teacherId)
            ->whereNotNull('class_code')
            ->distinct()
            ->orderBy('class_code')
            ->pluck('class_code');

        return self::withCounts($classCodes->all());
    }

    /**
     * Every class group in the school, ordered naturally (10-RPL, 10-TKJ, ...).
     *
     * @return array<int, array{class_code: string, students_count: int}>
     */
    public static function all(): array
    {
        $classCodes = Classroom::query()
            ->whereNotNull('class_code')
            ->distinct()
            ->pluck('class_code')
            ->sort(fn (string $a, string $b) => strnatcasecmp($a, $b))
            ->values()
            ->all();

        return self::withCounts($classCodes);
    }

    /**
     * Class groups whose attendance recap the user may view. The attendance
     * coordinator can recap every class, while a homeroom teacher can recap
     * only their own class.
     *
     * @return array<int, array{class_code: string, students_count: int}>
     */
    public static function forRecap(User $user): array
    {
        if ($user->isAttendanceCoordinator()) {
            return self::all();
        }

        if ($user->isHomeroomTeacher()) {
            return self::withCounts([$user->homeroom_class_code]);
        }

        return [];
    }

    /**
     * @param  array<int, string>  $classCodes
     * @return array<int, array{class_code: string, students_count: int}>
     */
    private static function withCounts(array $classCodes): array
    {
        if ($classCodes === []) {
            return [];
        }

        $counts = DB::table('classroom_student')
            ->join('classrooms', 'classrooms.id', '=', 'classroom_student.classroom_id')
            ->whereIn('classrooms.class_code', $classCodes)
            ->select('classrooms.class_code', DB::raw('COUNT(DISTINCT classroom_student.student_id) as students_count'))
            ->groupBy('classrooms.class_code')
            ->pluck('students_count', 'class_code');

        return array_map(fn (string $classCode) => [
            'class_code' => $classCode,
            'students_count' => (int) ($counts[$classCode] ?? 0),
        ], $classCodes);
    }
}
