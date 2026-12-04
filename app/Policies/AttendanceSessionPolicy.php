<?php

namespace App\Policies;

use App\Models\AttendanceSession;
use App\Models\User;

class AttendanceSessionPolicy
{
    public function view(User $user, AttendanceSession $session): bool
    {
        if ($user->isTeacher()) {
            return $session->teacher_id === $user->id;
        }

        return $session->classroom()->whereHas('students', fn ($q) => $q->where('users.id', $user->id))->exists();
    }

    public function update(User $user, AttendanceSession $session): bool
    {
        return $user->isTeacher() && $session->teacher_id === $user->id;
    }

    public function delete(User $user, AttendanceSession $session): bool
    {
        return $user->isTeacher() && $session->teacher_id === $user->id;
    }

    public function checkIn(User $user, AttendanceSession $session): bool
    {
        return $user->isStudent()
            && $session->classroom()->whereHas('students', fn ($q) => $q->where('users.id', $user->id))->exists();
    }
}
