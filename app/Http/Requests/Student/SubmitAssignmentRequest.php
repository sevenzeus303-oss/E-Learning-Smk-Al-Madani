<?php

namespace App\Http\Requests\Student;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class SubmitAssignmentRequest extends FormRequest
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
            'answer_text' => ['nullable', 'string', 'max:20000'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'file' => ['nullable', 'file', 'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,txt,zip,jpg,jpeg,png', 'max:10240'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $hasText = filled($this->input('answer_text'));
                $hasUrl = filled($this->input('external_url'));
                $hasFile = $this->hasFile('file');

                if ($hasText || $hasUrl || $hasFile) {
                    return;
                }

                /** @var Assignment|null $assignment */
                $assignment = $this->route('assignment');
                $user = $this->user();
                $hasExistingFile = $assignment !== null && $user !== null
                    && AssignmentSubmission::query()
                        ->where('assignment_id', $assignment->id)
                        ->where('student_id', $user->id)
                        ->whereNotNull('file_path')
                        ->exists();

                if (! $hasExistingFile) {
                    $validator->errors()->add(
                        'answer_text',
                        'Isi minimal salah satu: jawaban teks, tautan, atau unggah file tugas.',
                    );
                }
            },
        ];
    }
}
