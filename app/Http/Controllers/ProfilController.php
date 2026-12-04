<?php

namespace App\Http\Controllers;

use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfilController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('profil/index');
    }

    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $user->fill($request->validated());
        $user->save();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Profil Anda berhasil diperbarui.',
        ]);

        return back();
    }
}

