<?php

namespace App\Policies;

use App\Models\Assignment;
use App\Models\User;

class AssignmentPolicy
{
    public function view(User $user, Assignment $assignment): bool
    {
        if ($user->isTeacher()) {
            return $assignment->teacher_id === $user->id;
        }

        return $assignment->is_published
            && $assignment->classroom()->whereHas('students', fn ($q) => $q->where('users.id', $user->id))->exists();
    }

    public function update(User $user, Assignment $assignment): bool
    {
        return $user->isTeacher() && $assignment->teacher_id === $user->id;
    }

    public function delete(User $user, Assignment $assignment): bool
    {
        return $user->isTeacher() && $assignment->teacher_id === $user->id;
    }

    public function submit(User $user, Assignment $assignment): bool
    {
        return $user->isStudent()
            && $assignment->is_published
            && $assignment->classroom()->whereHas('students', fn ($q) => $q->where('users.id', $user->id))->exists();
    }
}
