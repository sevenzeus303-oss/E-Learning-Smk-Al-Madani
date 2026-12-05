<?php

namespace App\Policies;

use App\Models\AttendanceSession;
use App\Models\User;

class AttendanceSessionPolicy
{
    public function view(User $user, AttendanceSession $session): bool
    {
        if ($user->isAttendanceCoordinator()) {
            return true;
        }

        if ($user->isTeacher()) {
            return $user->taughtClassrooms()->where('class_code', $session->class_code)->exists();
        }

        return $this->studentBelongsToClass($user, $session);
    }

    public function update(User $user, AttendanceSession $session): bool
    {
        return $user->isTeacher()
            && ($user->isAttendanceCoordinator() || $session->teacher_id === $user->id);
    }

    public function delete(User $user, AttendanceSession $session): bool
    {
        return $user->isTeacher()
            && ($user->isAttendanceCoordinator() || $session->teacher_id === $user->id);
    }

    public function checkIn(User $user, AttendanceSession $session): bool
    {
        return $user->isStudent() && $this->studentBelongsToClass($user, $session);
    }

    private function studentBelongsToClass(User $user, AttendanceSession $session): bool
    {
        return $user->enrolledClassrooms()
            ->where('classrooms.class_code', $session->class_code)
            ->exists();
    }
}
