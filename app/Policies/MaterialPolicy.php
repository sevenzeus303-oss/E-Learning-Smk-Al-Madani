<?php

namespace App\Policies;

use App\Models\Material;
use App\Models\User;

class MaterialPolicy
{
    public function view(User $user, Material $material): bool
    {
        if ($user->isTeacher()) {
            return $material->teacher_id === $user->id;
        }

        return $material->classroom()
            ->whereHas('students', fn ($q) => $q->where('users.id', $user->id))
            ->exists();
    }

    public function delete(User $user, Material $material): bool
    {
        return $user->isTeacher() && $material->teacher_id === $user->id;
    }
}
