<?php

namespace App\Http\Requests\Teacher;

use App\Models\Classroom;
use App\Support\ScheduleConflictChecker;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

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
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i'],
            'schedule_slots' => ['nullable', 'array', 'min:1'],
            'schedule_slots.*.day_of_week' => [
                'required_with:schedule_slots',
                'string',
                Rule::in(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']),
            ],
            'schedule_slots.*.start_time' => ['required_with:schedule_slots', 'date_format:H:i'],
            'schedule_slots.*.end_time' => ['required_with:schedule_slots', 'date_format:H:i'],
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

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $slots = $this->resolvedSlots();

                if ($slots === []) {
                    return;
                }

                $classroom = $this->route('classroom');
                $ignoreClassroomId = $classroom instanceof Classroom ? $classroom->id : null;

                $errors = ScheduleConflictChecker::check(
                    $slots,
                    (int) $this->input('teacher_id'),
                    is_string($this->input('class_code')) ? $this->input('class_code') : null,
                    $ignoreClassroomId,
                );

                foreach ($errors as $message) {
                    $validator->errors()->add('schedule_slots', $message);
                }
            },
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function resolvedSlots(): array
    {
        $slots = $this->input('schedule_slots');

        if (is_array($slots) && $slots !== []) {
            return $slots;
        }

        if ($this->filled('day_of_week') && $this->filled('start_time') && $this->filled('end_time')) {
            return [[
                'day_of_week' => $this->input('day_of_week'),
                'start_time' => $this->input('start_time'),
                'end_time' => $this->input('end_time'),
            ]];
        }

        return [];
    }
}
