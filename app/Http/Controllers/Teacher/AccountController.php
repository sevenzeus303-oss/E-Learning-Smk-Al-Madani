<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreAccountRequest;
use App\Http\Requests\Teacher\UpdateAccountRequest;
use App\Models\User;
use App\Support\ClassEnrollment;
use App\Support\ClassGroup;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorizeManager($request);

        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', Rule::enum(UserRole::class)],
        ]);

        $search = trim($validated['q'] ?? '');
        $role = $validated['role'] ?? null;

        $accounts = User::query()
            ->with([
                'taughtClassrooms' => function ($query): void {
                    $query
                        ->select([
                            'id',
                            'teacher_id',
                            'name',
                            'class_code',
                            'course_code',
                            'credits',
                            'day_of_week',
                            'start_time',
                            'end_time',
                            'schedule_slots',
                        ])
                        ->orderBy('class_code')
                        ->orderBy('name');
                },
                'enrolledClassrooms' => function ($query): void {
                    $query->select([
                        'classrooms.id',
                        'classrooms.class_code',
                    ]);
                },
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('identity_number', 'like', "%{$search}%");
                });
            })
            ->when($role, fn ($query) => $query->where('role', $role))
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('teacher/accounts/index', [
            'accounts' => $accounts,
            'filters' => [
                'q' => $search,
                'role' => $role,
            ],
            'stats' => [
                'total' => User::query()->count(),
                'teachers' => User::query()->where('role', UserRole::Teacher)->count(),
                'students' => User::query()->where('role', UserRole::Student)->count(),
            ],
            'classGroups' => ClassGroup::all(),
        ]);
    }

    public function store(StoreAccountRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $role = UserRole::from($validated['role']);

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $role,
            'identity_number' => $validated['identity_number'] ?? null,
            'password' => $validated['password'],
            'email_verified_at' => now(),
        ]);

        if ($role === UserRole::Student && ! empty($validated['class_code'] ?? null)) {
            ClassEnrollment::syncStudent($user, $validated['class_code']);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Akun \"{$user->name}\" berhasil dibuat.",
        ]);

        return back();
    }

    public function update(UpdateAccountRequest $request, User $user): RedirectResponse
    {
        $this->authorizeManager($request);
        $validated = $request->validated();
        $submittedRole = UserRole::from($validated['role']);

        if ($submittedRole !== $user->role) {
            throw ValidationException::withMessages([
                'role' => 'Peran akun tidak dapat diubah. Hapus akun lalu buat akun baru jika perlu mengganti peran.',
            ]);
        }

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'identity_number' => $validated['identity_number'] ?? null,
        ]);

        if ($user->isStudent() && $request->exists('class_code')) {
            ClassEnrollment::syncStudent($user, $validated['class_code'] ?? null);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Akun \"{$user->name}\" berhasil diperbarui.",
        ]);

        return back();
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        $actor = $this->authorizeManager($request);

        abort_if(
            $actor->is($user),
            403,
            'Akun sendiri tidak dapat dihapus.',
        );

        abort_if(
            $user->isScheduleManager()
                && User::query()->where('is_schedule_manager', true)->count() <= 1,
            403,
            'Akun pengelola jadwal terakhir tidak dapat dihapus.',
        );

        $name = $user->name;
        $user->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Akun \"{$name}\" berhasil dihapus.",
        ]);

        return back();
    }

    public function resetPassword(Request $request, User $user): RedirectResponse
    {
        $this->authorizeManager($request);

        $user->forceFill([
            'password' => 'password',
            'remember_token' => Str::random(60),
        ])->save();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Password \"{$user->name}\" direset menjadi \"password\".",
        ]);

        return back();
    }

    private function authorizeManager(Request $request): User
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        abort_unless(
            $user->isScheduleManager(),
            403,
            'Hanya pengelola jadwal yang dapat mengelola akun.',
        );

        return $user;
    }
}
