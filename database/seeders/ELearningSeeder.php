<?php

namespace Database\Seeders;

use App\Enums\AttendanceStatus;
use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\User;
use Illuminate\Database\Seeder;

class ELearningSeeder extends Seeder
{
    /**
     * Seed SMK Al-Madani teacher, student, schedule classrooms, attendance, assignments, and quizzes.
     */
    public function run(): void
    {
        $todayDay = Classroom::currentIndonesianDay();
        $otherDays = array_values(array_diff(
            ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
            [$todayDay],
        ));

        $teacher1 = User::query()->updateOrCreate(
            ['email' => 'guru@smkalmadani.sch.id'],
            [
                'name' => 'Ahmad Fauzi, S.Kom.',
                'role' => UserRole::Teacher,
                'identity_number' => '19880412',
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        $teacher2 = User::query()->updateOrCreate(
            ['email' => 'guru2@smkalmadani.sch.id'],
            [
                'name' => 'Siti Aminah, S.Pd.',
                'role' => UserRole::Teacher,
                'identity_number' => '19910820',
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        $studentsData = [
            [
                'email' => 'siswa1@smkalmadani.sch.id',
                'name' => 'Rizky Ramadhan',
                'identity_number' => '2026001',
            ],
            [
                'email' => 'siswa2@smkalmadani.sch.id',
                'name' => 'Nabila Putri',
                'identity_number' => '2026002',
            ],
            [
                'email' => 'siswa3@smkalmadani.sch.id',
                'name' => 'Fajar Nugraha',
                'identity_number' => '2026003',
            ],
        ];

        $students = collect($studentsData)->map(function (array $data): User {
            return User::query()->updateOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'role' => UserRole::Student,
                    'identity_number' => $data['identity_number'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                ],
            );
        });

        // 2 Kelas Hari Ini (Purple Active Cards)
        $classroomTkj = Classroom::query()->updateOrCreate(
            ['code' => 'TKJ11A'],
            [
                'teacher_id' => $teacher1->id,
                'name' => 'ADMINISTRASI SISTEM JARINGAN',
                'subject' => 'Produktif TKJ',
                'class_code' => 'XI.TKJ.1',
                'course_code' => '154',
                'credits' => 3,
                'room' => 'EN1-P1',
                'day_of_week' => $todayDay,
                'start_time' => '09:10',
                'end_time' => '11:40',
                'description' => 'Kelas Administrasi Sistem Jaringan SMK Al-Madani.',
            ],
        );

        $classroomBind = Classroom::query()->updateOrCreate(
            ['code' => 'BIN11A'],
            [
                'teacher_id' => $teacher2->id,
                'name' => 'BAHASA INDONESIA',
                'subject' => 'Muatan Nasional',
                'class_code' => 'XI.TKJ.1',
                'course_code' => '253',
                'credits' => 2,
                'room' => 'EL3-P1',
                'day_of_week' => $todayDay,
                'start_time' => '13:00',
                'end_time' => '14:40',
                'description' => 'Pembelajaran Bahasa Indonesia SMK Al-Madani.',
            ],
        );

        // 3 Kelas Hari Lainnya (Royal-Blue Cards)
        $classroomMtk = Classroom::query()->updateOrCreate(
            ['code' => 'MTK11A'],
            [
                'teacher_id' => $teacher2->id,
                'name' => 'MATEMATIKA KEJURUAN',
                'subject' => 'Matematika',
                'class_code' => 'XI.TKJ.1',
                'course_code' => '310',
                'credits' => 3,
                'room' => 'EL1-P2',
                'day_of_week' => $otherDays[0] ?? 'Selasa',
                'start_time' => '10:00',
                'end_time' => '12:30',
                'description' => 'Kelas pembelajaran Matematika SMK Al-Madani.',
            ],
        );

        $classroomJar = Classroom::query()->updateOrCreate(
            ['code' => 'JAR11A'],
            [
                'teacher_id' => $teacher1->id,
                'name' => 'TEKNOLOGI LAYANAN JARINGAN',
                'subject' => 'Produktif TKJ',
                'class_code' => 'XI.TKJ.1',
                'course_code' => '412',
                'credits' => 3,
                'room' => 'LAB-TKJ2',
                'day_of_week' => $otherDays[0] ?? 'Selasa',
                'start_time' => '13:00',
                'end_time' => '15:30',
                'description' => 'Konfigurasi VoIP dan Layanan Jaringan.',
            ],
        );

        $classroomPkn = Classroom::query()->updateOrCreate(
            ['code' => 'PKN11A'],
            [
                'teacher_id' => $teacher2->id,
                'name' => 'PENDIDIKAN PANCASILA',
                'subject' => 'Muatan Nasional',
                'class_code' => 'XI.TKJ.1',
                'course_code' => '118',
                'credits' => 2,
                'room' => 'EL2-P1',
                'day_of_week' => $otherDays[1] ?? 'Rabu',
                'start_time' => '07:30',
                'end_time' => '09:30',
                'description' => 'Pendidikan Pancasila dan Kewarganegaraan.',
            ],
        );

        $allClassrooms = [$classroomTkj, $classroomBind, $classroomMtk, $classroomJar, $classroomPkn];

        foreach ($allClassrooms as $classroom) {
            foreach ($students as $student) {
                $classroom->students()->syncWithoutDetaching([
                    $student->id => ['joined_at' => now()],
                ]);
            }
        }

        // Open attendance sessions for Today's classes
        AttendanceSession::query()->updateOrCreate(
            [
                'classroom_id' => $classroomTkj->id,
                'title' => 'Pertemuan 2 - Konfigurasi Server Debian',
            ],
            [
                'teacher_id' => $teacher1->id,
                'session_date' => now()->toDateString(),
                'is_open' => true,
                'notes' => 'Silakan klik Masuk Kelas & Absen selama jam pelajaran berlangsung.',
            ],
        );

        AttendanceSession::query()->updateOrCreate(
            [
                'classroom_id' => $classroomBind->id,
                'title' => 'Pertemuan 2 - Teks Eksplanasi',
            ],
            [
                'teacher_id' => $teacher2->id,
                'session_date' => now()->toDateString(),
                'is_open' => true,
                'notes' => 'Presensi pertemuan Bahasa Indonesia.',
            ],
        );

        $closedSession = AttendanceSession::query()->updateOrCreate(
            [
                'classroom_id' => $classroomMtk->id,
                'title' => 'Pertemuan 1 - Persamaan Linear',
            ],
            [
                'teacher_id' => $teacher2->id,
                'session_date' => now()->subDays(2)->toDateString(),
                'is_open' => false,
                'notes' => 'Sesi pertemuan pertama telah selesai.',
            ],
        );

        AttendanceRecord::query()->updateOrCreate(
            [
                'attendance_session_id' => $closedSession->id,
                'student_id' => $students[0]->id,
            ],
            [
                'status' => AttendanceStatus::Present,
                'marked_by' => 'teacher',
                'marked_by_user_id' => $teacher2->id,
                'checked_in_at' => now()->subDays(2),
            ],
        );

        // Assignments
        $assignmentTkj = Assignment::query()->updateOrCreate(
            [
                'classroom_id' => $classroomTkj->id,
                'title' => 'Tugas 1 - Laporan Instalasi Linux Server',
            ],
            [
                'teacher_id' => $teacher1->id,
                'description' => "Susun laporan langkah instalasi dan konfigurasi IP Address pada Linux Server.\nUnggah file PDF atau tuliskan ringkasan konfigurasi pada kolom jawaban.",
                'due_at' => now()->addDays(5),
                'max_score' => 100,
                'submission_type' => 'any',
                'allow_late_submission' => true,
                'is_published' => true,
            ],
        );

        Assignment::query()->updateOrCreate(
            [
                'classroom_id' => $classroomMtk->id,
                'title' => 'Tugas 1 - Latihan Soal Aljabar',
            ],
            [
                'teacher_id' => $teacher2->id,
                'description' => 'Kerjakan latihan soal nomor 1 sampai 5 dan kumpulkan sebelum batas waktu.',
                'due_at' => now()->addDays(4),
                'max_score' => 100,
                'submission_type' => 'any',
                'allow_late_submission' => true,
                'is_published' => true,
            ],
        );

        AssignmentSubmission::query()->updateOrCreate(
            [
                'assignment_id' => $assignmentTkj->id,
                'student_id' => $students[0]->id,
            ],
            [
                'answer_text' => 'Konfigurasi eth0 static IP 192.168.10.1/24 telah berhasil diuji dengan ping antar client.',
                'submitted_at' => now()->subHour(),
                'is_late' => false,
            ],
        );

        // Sample Quiz in Jadwal Kuliah -> Kuis
        $quiz = Quiz::query()->updateOrCreate(
            [
                'classroom_id' => $classroomTkj->id,
                'title' => 'Kuis Pertemuan 2 - Dasar Jaringan & Linux',
            ],
            [
                'teacher_id' => $teacher1->id,
                'description' => 'Pilih satu jawaban yang paling tepat pada setiap soal berikut.',
                'duration_minutes' => 20,
                'due_at' => now()->addDays(7),
                'is_published' => true,
            ],
        );

        if ($quiz->questions()->count() === 0) {
            $sampleQuestions = [
                [
                    'question_text' => 'Perintah pada Linux Debian untuk melihat konfigurasi alamat IP secara lengkap adalah...',
                    'option_a' => 'ip addr show',
                    'option_b' => 'mkdir /etc/network',
                    'option_c' => 'chmod 755',
                    'option_d' => 'apt-get remove',
                    'correct_option' => 'a',
                    'points' => 50,
                    'sort_order' => 1,
                ],
                [
                    'question_text' => 'Port standar yang digunakan oleh layanan protokol SSH adalah...',
                    'option_a' => 'Port 80',
                    'option_b' => 'Port 21',
                    'option_c' => 'Port 22',
                    'option_d' => 'Port 443',
                    'correct_option' => 'c',
                    'points' => 50,
                    'sort_order' => 2,
                ],
            ];

            foreach ($sampleQuestions as $q) {
                QuizQuestion::create([
                    'quiz_id' => $quiz->id,
                    ...$q,
                ]);
            }
        }
    }
}
