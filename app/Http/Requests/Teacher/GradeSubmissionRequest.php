<?php

namespace App\Http\Requests\Teacher;

use App\Models\AssignmentSubmission;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class GradeSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isTeacher() ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var AssignmentSubmission|null $submission */
        $submission = $this->route('submission');
        $maxScore = $submission?->assignment->max_score ?? 100;

        return [
            'score' => ['required', 'integer', 'min:0', "max:{$maxScore}"],
            'feedback' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
