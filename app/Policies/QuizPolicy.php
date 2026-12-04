<?php

namespace App\Policies;

use App\Models\Quiz;
use App\Models\User;

class QuizPolicy
{
    public function view(User $user, Quiz $quiz): bool
    {
        if ($user->isTeacher()) {
            return $quiz->teacher_id === $user->id;
        }

        return $quiz->is_published
            && $quiz->classroom()->whereHas('students', fn ($q) => $q->where('users.id', $user->id))->exists();
    }

    public function update(User $user, Quiz $quiz): bool
    {
        return $user->isTeacher() && $quiz->teacher_id === $user->id;
    }

    public function delete(User $user, Quiz $quiz): bool
    {
        return $user->isTeacher() && $quiz->teacher_id === $user->id;
    }

    public function attempt(User $user, Quiz $quiz): bool
    {
        return $user->isStudent()
            && $quiz->is_published
            && $quiz->classroom()->whereHas('students', fn ($q) => $q->where('users.id', $user->id))->exists();
    }
}

