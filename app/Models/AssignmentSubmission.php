<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $assignment_id
 * @property int $student_id
 * @property string|null $answer_text
 * @property string|null $external_url
 * @property string|null $file_path
 * @property string|null $file_name
 * @property int|null $file_size
 * @property Carbon $submitted_at
 * @property bool $is_late
 * @property int|null $score
 * @property string|null $feedback
 * @property Carbon|null $graded_at
 * @property int|null $graded_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'assignment_id',
    'student_id',
    'answer_text',
    'external_url',
    'file_path',
    'file_name',
    'file_size',
    'submitted_at',
    'is_late',
    'score',
    'feedback',
    'graded_at',
    'graded_by',
])]
class AssignmentSubmission extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'submitted_at' => 'datetime',
            'graded_at' => 'datetime',
            'is_late' => 'boolean',
            'file_size' => 'integer',
            'score' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Assignment, $this>
     */
    public function assignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function grader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'graded_by');
    }
}
