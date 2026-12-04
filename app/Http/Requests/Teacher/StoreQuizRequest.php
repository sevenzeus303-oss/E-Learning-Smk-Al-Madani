<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuizRequest extends FormRequest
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
        $teacherId = $this->user()?->id;

        return [
            'classroom_id' => [
                'required',
                'integer',
                Rule::exists('classrooms', 'id')->where('teacher_id', $teacherId),
            ],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:240'],
            'due_at' => ['nullable', 'date'],
            'is_published' => ['boolean'],
            'questions' => ['required', 'array', 'min:1', 'max:50'],
            'questions.*.question_text' => ['required', 'string', 'max:2000'],
            'questions.*.option_a' => ['required', 'string', 'max:500'],
            'questions.*.option_b' => ['required', 'string', 'max:500'],
            'questions.*.option_c' => ['required', 'string', 'max:500'],
            'questions.*.option_d' => ['required', 'string', 'max:500'],
            'questions.*.correct_option' => ['required', 'string', Rule::in(['a', 'b', 'c', 'd'])],
            'questions.*.points' => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }
}

