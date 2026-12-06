<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreClassroomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isScheduleManager() ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->user();

        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'subject' => ['nullable', 'string', 'max:255'],
            'class_code' => ['nullable', 'string', 'max:40'],
            'course_code' => ['nullable', 'string', 'max:20'],
            'credits' => ['nullable', 'integer', 'min:1', 'max:12'],
            'room' => ['nullable', 'string', 'max:30'],
            'day_of_week' => [
                'nullable',
                'string',
                Rule::in(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']),
            ],
            'start_time' => ['nullable', 'string', 'max:5'],
            'end_time' => ['nullable', 'string', 'max:5'],
            'schedule_slots' => ['nullable', 'array', 'min:1'],
            'schedule_slots.*.day_of_week' => [
                'required_with:schedule_slots',
                'string',
                Rule::in(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']),
            ],
            'schedule_slots.*.start_time' => ['required_with:schedule_slots', 'string', 'max:5'],
            'schedule_slots.*.end_time' => ['required_with:schedule_slots', 'string', 'max:5'],
            'description' => ['nullable', 'string', 'max:2000'],
        ];

        if ($user?->isScheduleManager()) {
            $rules['teacher_id'] = [
                'required',
                'integer',
                Rule::exists('users', 'id')->where('role', 'teacher'),
            ];
        }

        return $rules;
    }
}
