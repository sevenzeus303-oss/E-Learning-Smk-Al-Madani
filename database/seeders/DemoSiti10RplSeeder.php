<?php

namespace Database\Seeders;

use App\Enums\AttendanceStatus;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\User;
use App\Support\ClassGroup;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class DemoSiti10RplSeeder extends Seeder
{
    public function run(): void
    {
        if (! User::query()->where('email', 'siti@smkalmadani.sch.id')->exists()) {
            $this->call(SchoolDataSeeder::class);
        }

        $siti = User::query()
            ->where('email', 'siti@smkalmadani.sch.id')
            ->firstOrFail();

        $ddpkClassroom = Classroom::query()
            ->where('teacher_id', $siti->id)
            ->where('class_code', '10-RPL')
            ->where('name', 'DDPK')
            ->orderBy('id')
            ->firstOrFail();

        $students = ClassGroup::students('10-RPL')->values();

        $this->seedAttendance($siti, $ddpkClassroom, $students);
        $this->seedOtherClassesAttendance();
    }

    /**
     * Populate attendance sessions for the other class groups so the
     * attendance coordinator's "Semua Kelas" semester recap is fully filled.
     */
    private function seedOtherClassesAttendance(): void
    {
        $today = Carbon::today();
        $semesterStart = Carbon::create(
            now()->year,
            now()->month <= 6 ? 1 : 7,
            1,
        )->startOfDay();

        $dates = [
            $semesterStart->copy()->addMonths(1)->addDays(9),
            $semesterStart->copy()->addMonths(2)->addDays(14),
            $semesterStart->copy()->addMonths(3)->addDays(7),
            $semesterStart->copy()->addMonths(4)->addDays(11),
            $today->copy()->subDays(3),
        ];

        $specialBySession = [
            [
                0 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                1 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                2 => ['status' => AttendanceStatus::Sick, 'notes' => 'Sakit demam, surat orang tua'],
                3 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin kegiatan keluarga'],
            ],
            [
                0 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                1 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                4 => ['status' => AttendanceStatus::Sick, 'notes' => 'Sakit flu dan batuk'],
                5 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin dispensasi sekolah'],
            ],
            [
                0 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                1 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                6 => ['status' => AttendanceStatus::Sick, 'notes' => 'Sakit, surat dokter menyusul'],
                7 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin mengurus administrasi'],
            ],
            [
                0 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                8 => ['status' => AttendanceStatus::Sick, 'notes' => 'Kurang enak badan (UKS)'],
                9 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin kegiatan OSIS'],
            ],
            [
                0 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                10 => ['status' => AttendanceStatus::Sick, 'notes' => 'Sakit demam'],
                11 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin keluarga'],
            ],
        ];

        $classCodes = ['10-TKJ', '11-RPL', '11-TKJ', '12-RPL', '12-TKJ'];

        foreach ($classCodes as $classCode) {
            $classroom = Classroom::query()
                ->where('class_code', $classCode)
                ->orderBy('id')
                ->firstOrFail();

            $students = ClassGroup::students($classCode)->values();

            if ($students->isEmpty()) {
                continue;
            }

            foreach ($dates as $index => $date) {
                $session = $this->upsertClassDateSession(
                    $classroom->id,
                    $classroom->teacher_id,
                    $classCode,
                    $date,
                    [
                        'title' => 'Presensi Barcode Kelas '.$classCode.' — Pertemuan '.($index + 1),
                        'opens_at' => $date->copy()->setTime(7, 0),
                        'closes_at' => $date->copy()->setTime(15, 0),
                        'is_open' => false,
                        'notes' => 'Absensi harian kelas '.$classCode.'.',
                    ],
                );

                $special = $specialBySession[$index];

                foreach ($students as $studentIndex => $student) {
                    $override = $special[$studentIndex] ?? null;
                    $status = $override['status'] ?? AttendanceStatus::Present;
                    $notes = $override['notes'] ?? null;

                    AttendanceRecord::query()->updateOrCreate(
                        [
                            'attendance_session_id' => $session->id,
                            'student_id' => $student->id,
                        ],
                        [
                            'status' => $status,
                            'marked_by' => 'teacher',
                            'marked_by_user_id' => $classroom->teacher_id,
                            'notes' => $notes,
                            'checked_in_at' => $date->copy()->setTime(7, 3 + ($studentIndex % 20)),
                        ],
                    );
                }
            }
        }
    }

    /**
     * @param  Collection<int, User>  $students
     */
    private function seedAttendance(User $siti, Classroom $ddpkClassroom, Collection $students): void
    {
        $today = Carbon::today();
        $now = Carbon::now();

        $sessionsPlan = [
            [
                'date' => $today->copy()->subDays(12),
                'title' => 'Presensi Barcode Kelas X RPL — Pertemuan 1',
                'notes' => 'Absensi harian melalui scan barcode NIS siswa.',
                'is_open' => false,
                'special' => [
                    7 => ['status' => AttendanceStatus::Sick, 'notes' => 'Sakit demam, surat izin orang tua'],
                    15 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin menghadiri kegiatan keluarga'],
                    29 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tanpa keterangan'],
                ],
            ],
            [
                'date' => $today->copy()->subDays(9),
                'title' => 'Presensi Barcode Kelas X RPL — Pertemuan 2',
                'notes' => 'Absensi harian kelas X RPL.',
                'is_open' => false,
                'special' => [
                    11 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin persiapan lomba akademik sekolah'],
                    21 => ['status' => AttendanceStatus::Sick, 'notes' => 'Sakit flu dan batuk'],
                ],
            ],
            [
                'date' => $today->copy()->subDays(5),
                'title' => 'Presensi Barcode Kelas X RPL — Pertemuan 3',
                'notes' => 'Absensi harian sebelum kegiatan praktikum laboratorium.',
                'is_open' => false,
                'special' => [
                    4 => ['status' => AttendanceStatus::Sick, 'notes' => 'Sakit, surat dokter menyusul'],
                    18 => ['status' => AttendanceStatus::Sick, 'notes' => 'Kurang enak badan (UKS)'],
                    24 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin mengurus administrasi kependudukan'],
                    32 => ['status' => AttendanceStatus::Absent, 'notes' => 'Tidak hadir'],
                ],
            ],
            [
                'date' => $today->copy()->subDays(2),
                'title' => 'Presensi Barcode Kelas X RPL — Pertemuan 4',
                'notes' => 'Absensi harian kelas X RPL.',
                'is_open' => false,
                'special' => [
                    9 => ['status' => AttendanceStatus::Excused, 'notes' => 'Izin dispensasi kegiatan OSIS'],
                ],
            ],
        ];

        foreach ($sessionsPlan as $plan) {
            /** @var Carbon $date */
            $date = $plan['date'];

            $session = $this->upsertClassDateSession($ddpkClassroom->id, $siti->id, '10-RPL', $date, [
                'title' => $plan['title'],
                'opens_at' => $date->copy()->setTime(7, 0),
                'closes_at' => $date->copy()->setTime(15, 30),
                'is_open' => $plan['is_open'],
                'notes' => $plan['notes'],
            ]);

            foreach ($students as $index => $student) {
                $override = $plan['special'][$index] ?? null;
                $status = $override['status'] ?? AttendanceStatus::Present;
                $notes = $override['notes'] ?? null;

                AttendanceRecord::query()->updateOrCreate(
                    [
                        'attendance_session_id' => $session->id,
                        'student_id' => $student->id,
                    ],
                    [
                        'status' => $status,
                        'marked_by' => 'teacher',
                        'marked_by_user_id' => $siti->id,
                        'notes' => $notes,
                        'checked_in_at' => $date->copy()->setTime(7, 2 + ($index % 22)),
                    ],
                );
            }
        }

        // Active session today: 28 students already scanned by Bu Siti, leaving index 0 (ADIA CETTA RAIHANAH - 261755)
        // and the last 6 students available for live camera barcode scan demonstration.
        $todaySession = $this->upsertClassDateSession($ddpkClassroom->id, $siti->id, '10-RPL', $today, [
            'title' => 'Presensi Barcode Harian Kelas X RPL',
            'opens_at' => $now->copy()->subHours(2),
            'closes_at' => $now->copy()->addHours(10),
            'is_open' => true,
            'notes' => 'Scan barcode NIS siswa melalui kamera guru.',
        ]);

        foreach ($students->slice(1, 28) as $index => $student) {
            $status = match ($index) {
                12 => AttendanceStatus::Sick,
                20 => AttendanceStatus::Excused,
                default => AttendanceStatus::Present,
            };

            $notes = match ($index) {
                12 => 'Sakit demam, izin orang tua',
                20 => 'Izin menghadiri acara keluarga',
                default => null,
            };

            AttendanceRecord::query()->updateOrCreate(
                [
                    'attendance_session_id' => $todaySession->id,
                    'student_id' => $student->id,
                ],
                [
                    'status' => $status,
                    'marked_by' => 'teacher',
                    'marked_by_user_id' => $siti->id,
                    'notes' => $notes,
                    'checked_in_at' => $now->copy()->subMinutes(max(5, 95 - ($index * 2))),
                ],
            );
        }
    }

    /**
     * @param  array{title: string, opens_at: Carbon, closes_at: Carbon, is_open: bool, notes: string}  $attributes
     */
    private function upsertClassDateSession(
        int $classroomId,
        int $teacherId,
        string $classCode,
        Carbon $date,
        array $attributes,
    ): AttendanceSession {
        $existing = AttendanceSession::query()
            ->where('class_code', $classCode)
            ->whereDate('session_date', $date->toDateString())
            ->first();

        if ($existing !== null) {
            $existing->update([
                'classroom_id' => $classroomId,
                'teacher_id' => $teacherId,
                ...$attributes,
            ]);

            return $existing;
        }

        return AttendanceSession::query()->create([
            'classroom_id' => $classroomId,
            'class_code' => $classCode,
            'teacher_id' => $teacherId,
            'session_date' => $date->toDateString(),
            ...$attributes,
        ]);
    }
}
