<?php

namespace App\Policies;

use App\Models\AssignmentSubmission;
use App\Models\User;

class AssignmentSubmissionPolicy
{
    public function view(User $user, AssignmentSubmission $submission): bool
    {
        if ($submission->student_id === $user->id) {
            return true;
        }

        return $user->isTeacher() && $submission->assignment->teacher_id === $user->id;
    }

    public function grade(User $user, AssignmentSubmission $submission): bool
    {
        return $user->isTeacher() && $submission->assignment->teacher_id === $user->id;
    }
}
