<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreMaterialRequest;
use App\Models\Classroom;
use App\Models\Material;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class MaterialController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $taughtClassrooms = $user->taughtClassrooms()
            ->select('id', 'name', 'subject', 'class_code', 'day_of_week', 'start_time', 'end_time')
            ->orderBy('name')
            ->get();

        $requestedId = $request->integer('classroom_id') ?: null;

        if ($requestedId !== null && ! $taughtClassrooms->contains('id', $requestedId)) {
            abort(404);
        }

        $selectedClassroom = $requestedId !== null
            ? $taughtClassrooms->firstWhere('id', $requestedId)
            : $taughtClassrooms->first();

        $materials = collect();

        if ($selectedClassroom !== null) {
            $siblingIds = $taughtClassrooms
                ->filter(fn (Classroom $item): bool => $item->name === $selectedClassroom->name
                    && $item->class_code === $selectedClassroom->class_code)
                ->pluck('id');

            $materials = Material::query()
                ->whereIn('classroom_id', $siblingIds)
                ->latest()
                ->get();
        }

        return Inertia::render('teacher/materials/index', [
            'classroom' => $selectedClassroom,
            'materials' => $materials,
        ]);
    }

    public function store(StoreMaterialRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validated();

        $filePath = null;
        $fileName = null;

        if ($request->hasFile('file')) {
            /** @var UploadedFile $file */
            $file = $request->file('file');
            $filePath = $file->store('materials', 'local');
            $fileName = $file->getClientOriginalName();
        }

        Material::create([
            'classroom_id' => $validated['classroom_id'],
            'teacher_id' => $user->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'file_path' => $filePath,
            'file_name' => $fileName,
            'link_url' => $validated['link_url'] ?? null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Materi berhasil ditambahkan.',
        ]);

        return back();
    }

    public function destroy(Material $material): RedirectResponse
    {
        Gate::authorize('delete', $material);

        if ($material->file_path !== null) {
            Storage::disk('local')->delete($material->file_path);
        }

        $material->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Materi berhasil dihapus.',
        ]);

        return back();
    }
}
