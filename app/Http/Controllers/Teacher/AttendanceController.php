<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\AttendanceStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\MarkAttendanceRequest;
use App\Http\Requests\Teacher\StoreAttendanceSessionRequest;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use App\Services\AttendanceRecapExporter;
use App\Support\ClassGroup;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    private const ALL_CLASSES = 'all';

    private const MONTH_NAMES = [
        1 => 'JANUARI',
        2 => 'FEBRUARI',
        3 => 'MARET',
        4 => 'APRIL',
        5 => 'MEI',
        6 => 'JUNI',
        7 => 'JULI',
        8 => 'AGUSTUS',
        9 => 'SEPTEMBER',
        10 => 'OKTOBER',
        11 => 'NOVEMBER',
        12 => 'DESEMBER',
    ];

    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $classCodes = $user->isAttendanceCoordinator()
            ? Classroom::query()->whereNotNull('class_code')->distinct()->pluck('class_code')
            : $user->taughtClassrooms()->whereNotNull('class_code')->distinct()->pluck('class_code');

        $sessions = AttendanceSession::query()
            ->whereIn('class_code', $classCodes)
            ->with('teacher:id,name')
            ->withCount('records')
            ->latest('session_date')
            ->latest('id')
            ->get();

        return Inertia::render('teacher/attendance/index', [
            'sessions' => $sessions,
            'classGroups' => ClassGroup::forTeacher($user->id, $user->isAttendanceCoordinator()),
            'canRecap' => $user->isAttendanceCoordinator() || $user->isHomeroomTeacher(),
        ]);
    }

    public function recap(Request $request): Response
    {
        [$classCode, $semester, $year, $recap] = $this->resolveRecap($request);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        return Inertia::render('teacher/attendance/recap', [
            'classGroups' => ClassGroup::forRecap($user),
            'selectedClassCode' => $classCode,
            'canViewAllClasses' => $user->isAttendanceCoordinator(),
            'semester' => $semester,
            'year' => $year,
            'years' => range(now()->year + 1, now()->year - 3),
            'months' => $recap['months'],
            'rows' => $recap['rows'],
        ]);
    }

    public function exportRecap(Request $request, AttendanceRecapExporter $exporter): HttpResponse
    {
        [$classCode, $semester, $year, $recap] = $this->resolveRecap($request);

        $filename = sprintf(
            'Rekap-Absensi-%s-%s-%d.xlsx',
            $classCode === self::ALL_CLASSES ? 'Semua-Kelas' : Str::slug($classCode),
            $semester === 'ganjil' ? 'Ganjil' : 'Genap',
            $year,
        );

        return response($exporter->make($recap), 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ]);
    }

    public function store(StoreAttendanceSessionRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validated();
        $classCode = $validated['class_code'];

        $alreadyExists = AttendanceSession::query()
            ->where('class_code', $classCode)
            ->whereDate('session_date', $validated['session_date'])
            ->exists();

        if ($alreadyExists) {
            throw ValidationException::withMessages([
                'class_code' => 'Absensi untuk kelas ini pada tanggal tersebut sudah dibuat. Satu kelas hanya perlu diabsen oleh satu guru per hari.',
            ]);
        }

        // Keep a classroom anchor for the class group, but the session itself
        // is daily and belongs to the whole class.
        $classroom = ($user->isAttendanceCoordinator()
                ? Classroom::query()
                : $user->taughtClassrooms())
            ->where('class_code', $classCode)
            ->orderBy('id')
            ->firstOrFail();

        $session = AttendanceSession::create([
            'classroom_id' => $classroom->id,
            'class_code' => $classCode,
            'teacher_id' => $user->id,
            'title' => $validated['title'],
            'session_date' => $validated['session_date'],
            'opens_at' => $validated['opens_at'] ?? null,
            'closes_at' => $validated['closes_at'] ?? null,
            'is_open' => $validated['is_open'] ?? true,
            'notes' => $validated['notes'] ?? null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Absensi harian kelas berhasil dibuat.',
        ]);

        return to_route('teacher.attendance.show', $session);
    }

    public function show(Request $request, AttendanceSession $attendanceSession): Response
    {
        Gate::authorize('view', $attendanceSession);

        $attendanceSession->load('classroom:id,name,subject,code');

        $students = $attendanceSession->class_code !== null
            ? ClassGroup::students($attendanceSession->class_code)
            : $attendanceSession->classroom->students()
                ->select('users.id', 'users.name', 'users.email', 'users.identity_number')
                ->orderBy('users.name')
                ->get();

        $recordsByStudent = $attendanceSession->records()
            ->get()
            ->keyBy('student_id');

        $roster = $students->map(function (User $student) use ($recordsByStudent): array {
            $record = $recordsByStudent->get($student->id);

            return [
                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'identity_number' => $student->identity_number,
                ],
                'record' => $record ? [
                    'id' => $record->id,
                    'status' => $record->status->value,
                    'marked_by' => $record->marked_by,
                    'notes' => $record->notes,
                    'checked_in_at' => $record->checked_in_at?->toIso8601String(),
                ] : null,
            ];
        });

        return Inertia::render('teacher/attendance/show', [
            'session' => [
                'id' => $attendanceSession->id,
                'title' => $attendanceSession->title,
                'class_code' => $attendanceSession->class_code,
                'session_date' => $attendanceSession->session_date->toDateString(),
                'opens_at' => $attendanceSession->opens_at?->toIso8601String(),
                'closes_at' => $attendanceSession->closes_at?->toIso8601String(),
                'is_open' => $attendanceSession->is_open,
                'is_currently_open' => $attendanceSession->isCurrentlyOpen(),
                'notes' => $attendanceSession->notes,
                'classroom' => $attendanceSession->classroom,
                'can_manage' => $attendanceSession->teacher_id === $request->user()?->id
                    || $request->user()?->isAttendanceCoordinator(),
            ],
            'roster' => $roster,
        ]);
    }

    public function toggle(AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('update', $attendanceSession);

        $attendanceSession->update([
            'is_open' => ! $attendanceSession->is_open,
        ]);

        $statusLabel = $attendanceSession->is_open ? 'dibuka' : 'ditutup';

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Sesi absensi berhasil {$statusLabel}.",
        ]);

        return back();
    }

    public function mark(MarkAttendanceRequest $request, AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('update', $attendanceSession);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $enrolledStudentIds = $attendanceSession->class_code !== null
            ? ClassGroup::students($attendanceSession->class_code)->pluck('id')->all()
            : $attendanceSession->classroom->students()->pluck('users.id')->all();

        $validated = $request->validated();

        foreach ($validated['records'] as $item) {
            $studentId = (int) $item['student_id'];
            if (! in_array($studentId, $enrolledStudentIds, true)) {
                continue;
            }

            AttendanceRecord::updateOrCreate(
                [
                    'attendance_session_id' => $attendanceSession->id,
                    'student_id' => $studentId,
                ],
                [
                    'status' => $item['status'],
                    'marked_by' => 'teacher',
                    'marked_by_user_id' => $user->id,
                    'notes' => $item['notes'] ?? null,
                    'checked_in_at' => now(),
                ],
            );
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Data absensi siswa berhasil disimpan.',
        ]);

        return back();
    }

    public function scan(Request $request, AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('update', $attendanceSession);

        $user = $request->user();
        abort_unless($user instanceof User, 401);

        if (! $attendanceSession->is_open) {
            throw ValidationException::withMessages([
                'nis' => 'Sesi absensi sedang ditutup. Buka kembali sesi terlebih dahulu sebelum melakukan scan barcode.',
            ]);
        }

        $validated = $request->validate([
            'nis' => ['required', 'string', 'max:100'],
        ]);

        $nis = trim((string) $validated['nis']);

        $students = $attendanceSession->class_code !== null
            ? ClassGroup::students($attendanceSession->class_code)
            : $attendanceSession->classroom->students()
                ->select('users.id', 'users.name', 'users.email', 'users.identity_number')
                ->get();

        $student = $students->first(
            fn (User $candidate): bool => $candidate->identity_number !== null
                && strcasecmp(trim($candidate->identity_number), $nis) === 0,
        );

        if (! $student instanceof User) {
            $classLabel = $attendanceSession->class_code ?? $attendanceSession->classroom->name;

            throw ValidationException::withMessages([
                'nis' => "Barcode NIS \"{$nis}\" tidak terdaftar sebagai siswa di kelas {$classLabel}.",
            ]);
        }

        $existing = AttendanceRecord::query()
            ->where('attendance_session_id', $attendanceSession->id)
            ->where('student_id', $student->id)
            ->first();

        $alreadyPresent = $existing !== null && $existing->status === AttendanceStatus::Present;

        AttendanceRecord::updateOrCreate(
            [
                'attendance_session_id' => $attendanceSession->id,
                'student_id' => $student->id,
            ],
            [
                'status' => AttendanceStatus::Present,
                'marked_by' => 'teacher',
                'marked_by_user_id' => $user->id,
                'notes' => $existing?->notes,
                'checked_in_at' => $alreadyPresent && $existing->checked_in_at !== null
                    ? $existing->checked_in_at
                    : now(),
            ],
        );

        $message = $alreadyPresent
            ? "{$student->name} (NIS {$nis}) sudah tercatat Hadir sebelumnya."
            : "Scan berhasil: {$student->name} (NIS {$nis}) tercatat HADIR.";

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $message,
        ]);

        return back();
    }

    public function destroy(AttendanceSession $attendanceSession): RedirectResponse
    {
        Gate::authorize('delete', $attendanceSession);

        $attendanceSession->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Sesi absensi berhasil dihapus.',
        ]);

        return to_route('teacher.attendance.index');
    }

    /**
     * @return array{0: string, 1: string, 2: int, 3: array<string, mixed>}
     */
    private function resolveRecap(Request $request): array
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $validated = $request->validate([
            'class_code' => ['nullable', 'string'],
            'semester' => ['nullable', 'string', Rule::in(['ganjil', 'genap'])],
            'year' => ['nullable', 'integer', 'min:2000', 'max:2100'],
        ]);

        $isCoordinator = $user->isAttendanceCoordinator();

        abort_unless(
            $isCoordinator || $user->isHomeroomTeacher(),
            403,
            'Rekap absensi hanya dapat diakses oleh wali kelas dan koordinator absensi.',
        );

        $semester = $validated['semester'] ?? $this->currentSemester();
        $year = (int) ($validated['year'] ?? now()->year);

        $classGroups = ClassGroup::forRecap($user);
        $allowedCodes = array_column($classGroups, 'class_code');

        $requested = $validated['class_code'] ?? null;

        if ($requested === self::ALL_CLASSES && ! $isCoordinator) {
            throw ValidationException::withMessages([
                'class_code' => 'Anda tidak memiliki akses untuk merekap semua kelas.',
            ]);
        }

        if ($requested !== null && $requested !== self::ALL_CLASSES && ! in_array($requested, $allowedCodes, true)) {
            throw ValidationException::withMessages([
                'class_code' => 'Kelas yang dipilih tidak tersedia untuk akun Anda.',
            ]);
        }

        $classCode = $requested
            ?? ($isCoordinator ? self::ALL_CLASSES : ($allowedCodes[0] ?? null));

        abort_if($classCode === null, 404, 'Belum ada kelas.');

        $classCodes = $classCode === self::ALL_CLASSES ? $allowedCodes : [$classCode];

        return [$classCode, $semester, $year, $this->buildRecap($classCodes, $semester, $year)];
    }

    private function currentSemester(): string
    {
        return now()->month <= 6 ? 'genap' : 'ganjil';
    }

    /**
     * @param  array<int, string>  $classCodes
     * @return array<string, mixed>
     */
    private function buildRecap(array $classCodes, string $semester, int $year): array
    {
        $startMonth = $semester === 'ganjil' ? 7 : 1;
        $start = Carbon::create($year, $startMonth, 1)->startOfDay();
        $end = $start->copy()->addMonths(5)->endOfMonth();

        $months = [];

        for ($offset = 0; $offset < 6; $offset++) {
            $number = $startMonth + $offset;
            $months[] = [
                'number' => $number,
                'label' => self::MONTH_NAMES[$number],
            ];
        }

        $rows = [];

        foreach ($classCodes as $classCode) {
            $students = ClassGroup::students($classCode);

            $sessions = AttendanceSession::query()
                ->where('class_code', $classCode)
                ->whereBetween('session_date', [$start->toDateString(), $end->toDateString()])
                ->get(['id', 'session_date']);

            $sessionMonths = $sessions->mapWithKeys(
                fn (AttendanceSession $session) => [$session->id => $session->session_date->month],
            );

            $records = AttendanceRecord::query()
                ->whereIn('attendance_session_id', $sessions->pluck('id'))
                ->whereIn('student_id', $students->pluck('id'))
                ->get(['attendance_session_id', 'student_id', 'status']);

            foreach ($students as $student) {
                $monthsData = [];

                foreach ($months as $month) {
                    $monthsData[$month['number']] = ['sick' => 0, 'excused' => 0, 'absent' => 0];
                }

                $rows[$student->id] = [
                    'student' => [
                        'id' => $student->id,
                        'name' => $student->name,
                        'identity_number' => $student->identity_number,
                    ],
                    'class_code' => $classCode,
                    'months' => $monthsData,
                    'totals' => ['sick' => 0, 'excused' => 0, 'absent' => 0],
                ];
            }

            foreach ($records as $record) {
                $month = $sessionMonths->get($record->attendance_session_id);

                if (! isset($rows[$record->student_id], $rows[$record->student_id]['months'][$month])) {
                    continue;
                }

                $key = match ($record->status) {
                    AttendanceStatus::Sick => 'sick',
                    AttendanceStatus::Excused => 'excused',
                    AttendanceStatus::Absent => 'absent',
                    default => null,
                };

                if ($key === null) {
                    continue;
                }

                $rows[$record->student_id]['months'][$month][$key]++;
                $rows[$record->student_id]['totals'][$key]++;
            }
        }

        return [
            'semester' => $semester,
            'semesterLabel' => $semester === 'ganjil' ? 'GANJIL' : 'GENAP',
            'year' => $year,
            'class_code' => count($classCodes) === 1 ? $classCodes[0] : self::ALL_CLASSES,
            'months' => $months,
            'rows' => array_values($rows),
            'start_date' => $start->toDateString(),
            'end_date' => $end->toDateString(),
        ];
    }
}
