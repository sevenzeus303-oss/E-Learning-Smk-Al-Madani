<?php

namespace App\Http\Controllers;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Material;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileDownloadController extends Controller
{
    public function assignmentAttachment(Assignment $assignment): StreamedResponse
    {
        Gate::authorize('view', $assignment);

        abort_if(
            $assignment->attachment_path === null || ! Storage::disk('local')->exists($assignment->attachment_path),
            404,
            'Lampiran tugas tidak ditemukan.',
        );

        return Storage::disk('local')->download(
            $assignment->attachment_path,
            $assignment->attachment_name ?? basename($assignment->attachment_path),
        );
    }

    public function materialFile(Material $material): StreamedResponse
    {
        Gate::authorize('view', $material);

        abort_if(
            $material->file_path === null || ! Storage::disk('local')->exists($material->file_path),
            404,
            'File materi tidak ditemukan.',
        );

        return Storage::disk('local')->download(
            $material->file_path,
            $material->file_name ?? basename($material->file_path),
        );
    }

    public function submissionFile(AssignmentSubmission $submission): StreamedResponse
    {
        Gate::authorize('view', $submission);

        abort_if(
            $submission->file_path === null || ! Storage::disk('local')->exists($submission->file_path),
            404,
            'File jawaban tidak ditemukan.',
        );

        return Storage::disk('local')->download(
            $submission->file_path,
            $submission->file_name ?? basename($submission->file_path),
        );
    }
}
