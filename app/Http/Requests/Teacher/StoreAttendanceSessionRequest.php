<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAttendanceSessionRequest extends FormRequest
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
        $user = $this->user();

        $classCodeRule = Rule::exists('classrooms', 'class_code');

        if (! $user?->isAttendanceCoordinator()) {
            $classCodeRule->where('teacher_id', $user?->id);
        }

        return [
            'class_code' => [
                'required',
                'string',
                $classCodeRule,
            ],
            'title' => ['required', 'string', 'max:255'],
            'session_date' => ['required', 'date'],
            'opens_at' => ['nullable', 'date'],
            'closes_at' => ['nullable', 'date', 'after_or_equal:opens_at'],
            'is_open' => ['boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
