<?php

namespace App\Http\Requests\Teacher;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isScheduleManager() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $data = [
            'email' => is_string($this->email) ? strtolower(trim($this->email)) : $this->email,
            'identity_number' => is_string($this->identity_number) && trim($this->identity_number) !== ''
                ? trim($this->identity_number)
                : null,
        ];

        if ($this->exists('class_code')) {
            $data['class_code'] = is_string($this->class_code) && trim($this->class_code) !== ''
                ? trim($this->class_code)
                : null;
        }

        $this->merge($data);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user),
            ],
            'role' => ['required', Rule::enum(UserRole::class)],
            'identity_number' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('users', 'identity_number')->ignore($user),
            ],
            'class_code' => ['nullable', 'string', 'max:40', Rule::exists('classrooms', 'class_code')],
        ];
    }
}
