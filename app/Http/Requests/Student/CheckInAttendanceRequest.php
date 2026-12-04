<?php

namespace App\Http\Requests\Student;

use App\Enums\AttendanceStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckInAttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isStudent() ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => [
                'required',
                'string',
                Rule::in([
                    AttendanceStatus::Present->value,
                    AttendanceStatus::Excused->value,
                    AttendanceStatus::Sick->value,
                ]),
            ],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
