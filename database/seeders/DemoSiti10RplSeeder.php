<?php

namespace Database\Seeders;

use App\Enums\AttendanceStatus;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\Classroom;
use App\Models\Material;
use App\Models\User;
use App\Support\ClassGroup;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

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

        $mulokClassroom = Classroom::query()
            ->where('teacher_id', $siti->id)
            ->where('class_code', '10-RPL')
            ->where('name', 'MULOK')
            ->orderBy('id')
            ->first() ?? $ddpkClassroom;

        $students = ClassGroup::students('10-RPL')->values();

        $this->seedMaterials($siti, $ddpkClassroom, $mulokClassroom);
        $this->seedAssignments($siti, $ddpkClassroom, $mulokClassroom, $students);
        $this->seedAttendance($siti, $ddpkClassroom, $students);
    }

    private function seedMaterials(User $siti, Classroom $ddpkClassroom, Classroom $mulokClassroom): void
    {
        $items = [
            [
                'classroom_id' => $ddpkClassroom->id,
                'title' => 'Modul 1: Pengenalan Algoritma, Flowchart & Pseudocode',
                'description' => 'Materi dasar penyusunan logika pemrograman menggunakan notasi kalimat deskriptif, pseudocode, dan simbol standar flowchart ANSI/ISO untuk pemecahan masalah.',
                'storage_path' => 'materials/demo-10rpl/modul-01-algoritma-flowchart.pdf',
                'file_name' => 'Modul-01-Algoritma-dan-Flowchart-DDPK-10RPL.pdf',
                'link_url' => 'https://developer.mozilla.org/id/docs/Glossary/Algorithm',
                'pdf_lines' => [
                    'Mata Pelajaran : Dasar-Dasar Program Keahlian (DDPK - RPL)',
                    'Kelas          : X RPL - SMK Al-Madani',
                    'Guru Pengampu  : Siti Mustiani, S.Kom',
                    '',
                    'RINGKASAN MATERI PERTEMUAN 1:',
                    '1. Pengertian Algoritma: Urutan langkah logis dan sistematis untuk menyelesaikan masalah.',
                    '2. Struktur Dasar Algoritma: Runtunan (Sequence), Pemilihan (Selection), Perulangan (Looping).',
                    '3. Simbol Utama Flowchart: Terminator, Process, Input/Output, Decision, dan Flowline.',
                    '4. Contoh Kasus: Menghitung total belanja dan kembalian di kasir kantin sekolah.',
                ],
            ],
            [
                'classroom_id' => $ddpkClassroom->id,
                'title' => 'Modul 2: Struktur Dasar HTML5 & Elemen Semantik Web',
                'description' => 'Panduan praktik membuat kerangka halaman web modern menggunakan tag semantik HTML5 (header, nav, main, section, article, footer), tabel, dan formulir input.',
                'storage_path' => 'materials/demo-10rpl/modul-02-struktur-html5.pdf',
                'file_name' => 'Modul-02-Struktur-Dasar-HTML5-DDPK-10RPL.pdf',
                'link_url' => 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
                'pdf_lines' => [
                    'Mata Pelajaran : Dasar-Dasar Program Keahlian (DDPK - RPL)',
                    'Kelas          : X RPL - SMK Al-Madani',
                    'Guru Pengampu  : Siti Mustiani, S.Kom',
                    '',
                    'RINGKASAN MATERI PERTEMUAN 2:',
                    '1. Anatomi dokumen HTML5 (<!DOCTYPE html>, <html>, <head>, <body>).',
                    '2. Penggunaan tag heading, paragraf, daftar (ul/ol), tautan (a), dan gambar (img).',
                    '3. Pentingnya Semantic HTML untuk aksesibilitas dan kerapian kode program.',
                    '4. Latihan mandiri: Menyusun halaman biodata diri siswa kelas X RPL.',
                ],
            ],
            [
                'classroom_id' => $ddpkClassroom->id,
                'title' => 'Modul 3: Desain Tampilan Web dengan CSS3 & Flexbox',
                'description' => 'Materi pengaturan tipografi, warna, box model (margin, border, padding), serta tata letak responsif menggunakan CSS Flexbox untuk perangkat desktop dan mobile.',
                'storage_path' => 'materials/demo-10rpl/modul-03-css3-flexbox.pdf',
                'file_name' => 'Modul-03-CSS3-dan-Flexbox-DDPK-10RPL.pdf',
                'link_url' => 'https://web.dev/learn/css/flexbox',
                'pdf_lines' => [
                    'Mata Pelajaran : Dasar-Dasar Program Keahlian (DDPK - RPL)',
                    'Kelas          : X RPL - SMK Al-Madani',
                    'Guru Pengampu  : Siti Mustiani, S.Kom',
                    '',
                    'RINGKASAN MATERI PERTEMUAN 3:',
                    '1. Cara menghubungkan file eksternal style.css ke dalam dokumen HTML.',
                    '2. Konsep CSS Box Model: Content, Padding, Border, dan Margin.',
                    '3. Properti utama Flexbox: display: flex, justify-content, align-items, flex-wrap, gap.',
                    '4. Penerapan media query (@media) agar tampilan rapi di layar HP maupun laptop.',
                ],
            ],
            [
                'classroom_id' => $mulokClassroom->id,
                'title' => 'Materi 1: Budaya Kerja Industri IT (5R) & Etika Digital',
                'description' => 'Pengenalan budaya kerja industri perangkat lunak (Ringkas, Rapi, Resik, Rawat, Rajin), keselamatan kerja di laboratorium komputer, serta etika jejak digital.',
                'storage_path' => 'materials/demo-10rpl/materi-01-budaya-kerja-5r.pdf',
                'file_name' => 'Materi-01-Budaya-Kerja-Industri-MULOK-10RPL.pdf',
                'link_url' => null,
                'pdf_lines' => [
                    'Mata Pelajaran : Muatan Lokal (MULOK)',
                    'Kelas          : X RPL - SMK Al-Madani',
                    'Guru Pengampu  : Siti Mustiani, S.Kom',
                    '',
                    'RINGKASAN MATERI MULOK:',
                    '1. Penerapan prinsip 5R (Ringkas, Rapi, Resik, Rawat, Rajin) di Lab Komputer RPL.',
                    '2. Prosedur K3LH (Keselamatan dan Kesehatan Kerja) saat menggunakan perangkat PC.',
                    '3. Etika komunikasi profesional dan perlindungan data pribadi di dunia digital.',
                ],
            ],
        ];

        foreach ($items as $item) {
            $this->writePdf(
                $item['storage_path'],
                $item['title'],
                $item['pdf_lines'],
            );

            Material::query()->updateOrCreate(
                [
                    'classroom_id' => $item['classroom_id'],
                    'teacher_id' => $siti->id,
                    'title' => $item['title'],
                ],
                [
                    'description' => $item['description'],
                    'file_path' => $item['storage_path'],
                    'file_name' => $item['file_name'],
                    'link_url' => $item['link_url'],
                ],
            );
        }
    }

    /**
     * @param  Collection<int, User>  $students
     */
    private function seedAssignments(
        User $siti,
        Classroom $ddpkClassroom,
        Classroom $mulokClassroom,
        Collection $students,
    ): void {
        $now = Carbon::now();

        $attachment1Path = 'assignments/demo-10rpl/soal-tugas-01-flowchart-kasir.pdf';
        $this->writePdf(
            $attachment1Path,
            'Soal Tugas 1: Algoritma & Flowchart Kasir Kantin',
            [
                'Mata Pelajaran : DDPK - Kelas X RPL',
                'Guru Pengampu  : Siti Mustiani, S.Kom',
                '',
                'INSTRUKSI PENGERJAAN:',
                '1. Buatlah pseudocode dan diagram flowchart untuk menghitung total belanja di kantin.',
                '2. Jika total belanja >= Rp25.000, berikan potongan diskon sebesar 10%.',
                '3. Tampilkan total bayar akhir serta uang kembalian pembeli.',
                '4. Kumpulkan jawaban dalam bentuk teks pseudocode, link diagram, atau file PDF.',
            ],
        );

        $assignment1 = Assignment::query()->updateOrCreate(
            [
                'classroom_id' => $ddpkClassroom->id,
                'teacher_id' => $siti->id,
                'title' => 'Tugas 1: Algoritma & Flowchart Sistem Kasir Kantin SMK Al-Madani',
            ],
            [
                'description' => "Buatlah rancangan algoritma (pseudocode) dan diagram alir (flowchart) untuk sistem perhitungan transaksi di kantin sekolah dengan ketentuan:\n1. Input nama menu, harga satuan, dan jumlah beli.\n2. Jika total belanja minimal Rp25.000 maka mendapat diskon 10%.\n3. Hitung total akhir dan kembalian dari uang yang dibayarkan.\n\nSilakan kumpulkan melalui kolom jawaban teks, tautan Draw.io/Figma, atau unggah file PDF.",
                'attachment_path' => $attachment1Path,
                'attachment_name' => 'Soal-Tugas-01-Flowchart-Kasir-10RPL.pdf',
                'due_at' => $now->copy()->subDays(4)->setTime(23, 59),
                'max_score' => 100,
                'submission_type' => 'any',
                'allow_late_submission' => true,
                'is_published' => true,
            ],
        );

        $feedbackPool = [
            'Alur logika percabangan diskon dan perhitungan kembalian sudah sangat tepat dan rapi. Pertahankan!',
            'Pseudocode sudah jelas dan mudah dipahami, simbol decision pada flowchart juga sudah sesuai standar.',
            'Bagus sekali! Variabel input dan output sudah lengkap, hanya perlu merapikan penamaan variabel saja.',
            'Langkah algoritma sudah benar, pastikan simbol input/output memakai jajargenjang pada tugas berikutnya ya.',
            'Penyelesaian studi kasus sudah tepat dan terstruktur dengan baik.',
        ];

        foreach ($students->take(28) as $index => $student) {
            $isLate = $index >= 25;
            $submittedAt = $isLate
                ? $now->copy()->subDays(3)->setTime(8 + ($index % 6), 15)
                : $now->copy()->subDays(5)->setTime(14 + ($index % 7), 10 + $index);

            $filePath = null;
            $fileName = null;
            $fileSize = null;

            if ($index < 6) {
                $nis = $student->identity_number ?? (string) $student->id;
                $filePath = "submissions/demo-10rpl/tugas1-{$nis}.pdf";
                $fileName = "Jawaban-Tugas1-Flowchart-{$nis}.pdf";
                $fileSize = $this->writePdf(
                    $filePath,
                    "Jawaban Tugas 1 - {$student->name}",
                    [
                        "Nama Siswa : {$student->name}",
                        "NIS        : {$nis}",
                        'Kelas      : X RPL',
                        '',
                        'PSEUDOCODE KASIR KANTIN:',
                        '1. BACA harga_satuan, jumlah_beli, uang_bayar',
                        '2. HITUNG subtotal = harga_satuan * jumlah_beli',
                        '3. JIKA subtotal >= 25000 MAKA diskon = 0.10 * subtotal SELAIN ITU diskon = 0',
                        '4. HITUNG total_bayar = subtotal - diskon',
                        '5. HITUNG kembalian = uang_bayar - total_bayar',
                        '6. TAMPILKAN total_bayar, kembalian',
                    ],
                );
            }

            $isGraded = $index < 22;
            $scores = [95, 92, 90, 88, 94, 86, 91, 89, 93, 85, 96, 87];
            $score = $isGraded ? $scores[$index % count($scores)] : null;

            AssignmentSubmission::query()->updateOrCreate(
                [
                    'assignment_id' => $assignment1->id,
                    'student_id' => $student->id,
                ],
                [
                    'answer_text' => "Algoritma Kasir Kantin oleh {$student->name}:\n1. Input harga_satuan, jumlah_beli, uang_bayar\n2. subtotal = harga_satuan * jumlah_beli\n3. Jika subtotal >= 25000 maka diskon = subtotal * 10%, selain itu diskon = 0\n4. total_bayar = subtotal - diskon\n5. kembalian = uang_bayar - total_bayar\n6. Output total_bayar dan kembalian.",
                    'external_url' => $index % 3 === 0 ? 'https://app.diagrams.net/' : null,
                    'file_path' => $filePath,
                    'file_name' => $fileName,
                    'file_size' => $fileSize,
                    'submitted_at' => $submittedAt,
                    'is_late' => $isLate,
                    'score' => $score,
                    'feedback' => $isGraded ? $feedbackPool[$index % count($feedbackPool)] : null,
                    'graded_at' => $isGraded ? $now->copy()->subDays(2)->setTime(10, $index % 50) : null,
                    'graded_by' => $isGraded ? $siti->id : null,
                ],
            );
        }

        $attachment2Path = 'assignments/demo-10rpl/jobsheet-tugas-02-biodata-html-css.pdf';
        $this->writePdf(
            $attachment2Path,
            'Jobsheet Praktik 2: Halaman Biodata HTML5 & CSS3',
            [
                'Mata Pelajaran : DDPK - Kelas X RPL',
                'Guru Pengampu  : Siti Mustiani, S.Kom',
                '',
                'KETENTUAN PRAKTIK:',
                '1. Buat satu halaman profil/portofolio siswa menggunakan tag semantik HTML5.',
                '2. Gunakan CSS Flexbox untuk menata kartu profil, daftar keahlian, dan jadwal belajar.',
                '3. Kumpulkan ringkasan kode HTML/CSS, tautan repositori/preview, atau file laporan PDF.',
            ],
        );

        $assignment2 = Assignment::query()->updateOrCreate(
            [
                'classroom_id' => $ddpkClassroom->id,
                'teacher_id' => $siti->id,
                'title' => 'Tugas Praktik 2: Membuat Halaman Biodata Siswa dengan HTML5 & CSS3',
            ],
            [
                'description' => "Buatlah halaman web profil diri masing-masing menggunakan struktur semantik HTML5 dan styling CSS3 Flexbox.\n\nKomponen minimal yang wajib ada:\n- Header berisi nama lengkap, jurusan (X RPL), dan deskripsi singkat.\n- Bagian daftar minat/keahlian pemrograman.\n- Tabel atau kartu riwayat pendidikan.\n- Footer berisi kontak email sekolah.",
                'attachment_path' => $attachment2Path,
                'attachment_name' => 'Jobsheet-Tugas-02-Biodata-HTML-CSS-10RPL.pdf',
                'due_at' => $now->copy()->addDays(5)->setTime(23, 59),
                'max_score' => 100,
                'submission_type' => 'any',
                'allow_late_submission' => true,
                'is_published' => true,
            ],
        );

        foreach ($students->take(14) as $index => $student) {
            // Keep index 0 ungraded so the first student account can still test updating a submission,
            // while indices 1..5 are already graded and 6..13 await teacher grading.
            $isGraded = $index >= 1 && $index <= 5;

            AssignmentSubmission::query()->updateOrCreate(
                [
                    'assignment_id' => $assignment2->id,
                    'student_id' => $student->id,
                ],
                [
                    'answer_text' => "Saya telah menyelesaikan halaman profil HTML5 & CSS3 menggunakan elemen <header>, <main>, <section>, dan tata letak Flexbox responsif ({$student->name} - X RPL).",
                    'external_url' => 'https://codepen.io/',
                    'file_path' => null,
                    'file_name' => null,
                    'file_size' => null,
                    'submitted_at' => $now->copy()->subHours(30 - $index),
                    'is_late' => false,
                    'score' => $isGraded ? (90 + ($index % 7)) : null,
                    'feedback' => $isGraded ? 'Tampilan kartu profil rapi dan penggunaan Flexbox sudah responsif.' : null,
                    'graded_at' => $isGraded ? $now->copy()->subHours(6) : null,
                    'graded_by' => $isGraded ? $siti->id : null,
                ],
            );
        }

        $attachment3Path = 'assignments/demo-10rpl/panduan-observasi-budaya-kerja-5r.pdf';
        $this->writePdf(
            $attachment3Path,
            'Panduan Tugas Observasi Budaya Kerja 5R di Lab RPL',
            [
                'Mata Pelajaran : Muatan Lokal (MULOK) - Kelas X RPL',
                'Guru Pengampu  : Siti Mustiani, S.Kom',
                '',
                'PETUNJUK TUGAS:',
                '1. Amati penerapan 5R (Ringkas, Rapi, Resik, Rawat, Rajin) di ruang praktik/lab komputer.',
                '2. Tuliskan minimal 3 kebiasaan baik yang sudah berjalan dan 2 usulan perbaikan.',
            ],
        );

        $assignment3 = Assignment::query()->updateOrCreate(
            [
                'classroom_id' => $mulokClassroom->id,
                'teacher_id' => $siti->id,
                'title' => 'Tugas Observasi: Penerapan Budaya Kerja 5R di Lab Komputer RPL',
            ],
            [
                'description' => 'Tuliskan hasil pengamatan singkat kalian mengenai penerapan budaya kerja 5R (Ringkas, Rapi, Resik, Rawat, Rajin) selama kegiatan praktikum di Lab Komputer RPL, beserta minimal 2 saran agar perangkat lab tetap awet dan nyaman digunakan.',
                'attachment_path' => $attachment3Path,
                'attachment_name' => 'Panduan-Observasi-5R-Lab-RPL.pdf',
                'due_at' => $now->copy()->addDays(7)->setTime(23, 59),
                'max_score' => 100,
                'submission_type' => 'any',
                'allow_late_submission' => true,
                'is_published' => true,
            ],
        );

        // Leave the first two students without a submission on Assignment 3 so fresh submission can be tested right away.
        foreach ($students->slice(2, 9)->values() as $offset => $student) {
            AssignmentSubmission::query()->updateOrCreate(
                [
                    'assignment_id' => $assignment3->id,
                    'student_id' => $student->id,
                ],
                [
                    'answer_text' => "Hasil Observasi 5R ({$student->name}):\n1. Kabel jaringan dan kursi kerja sudah dirapikan kembali setelah praktikum selesai.\n2. Usulan: Menambahkan label nomor pada setiap mouse/keyboard dan jadwal piket pembersihan layar monitor setiap hari Jumat.",
                    'external_url' => null,
                    'file_path' => null,
                    'file_name' => null,
                    'file_size' => null,
                    'submitted_at' => $now->copy()->subHours(18 - $offset),
                    'is_late' => false,
                    'score' => null,
                    'feedback' => null,
                    'graded_at' => null,
                    'graded_by' => null,
                ],
            );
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
                'title' => 'Presensi Kelas X RPL — Pertemuan 1 DDPK (Pengenalan Algoritma)',
                'notes' => 'Materi pengenalan logika algoritma dan studi kasus sehari-hari.',
                'is_open' => false,
                'special' => [
                    7 => ['status' => AttendanceStatus::Sick, 'marked_by' => 'student', 'notes' => 'Sakit demam, izin istirahat di rumah'],
                    15 => ['status' => AttendanceStatus::Excused, 'marked_by' => 'student', 'notes' => 'Izin menghadiri kegiatan keluarga'],
                    29 => ['status' => AttendanceStatus::Absent, 'marked_by' => 'teacher', 'notes' => 'Tanpa keterangan'],
                ],
            ],
            [
                'date' => $today->copy()->subDays(9),
                'title' => 'Presensi Kelas X RPL — Pertemuan 2 DDPK (Flowchart & Pseudocode)',
                'notes' => 'Praktik membuat simbol diagram alir di buku latihan dan aplikasi.',
                'is_open' => false,
                'special' => [
                    11 => ['status' => AttendanceStatus::Excused, 'marked_by' => 'student', 'notes' => 'Izin persiapan lomba akademik sekolah'],
                    21 => ['status' => AttendanceStatus::Sick, 'marked_by' => 'student', 'notes' => 'Sakit flu dan batuk'],
                ],
            ],
            [
                'date' => $today->copy()->subDays(5),
                'title' => 'Presensi Kelas X RPL — Pertemuan 3 DDPK (Struktur Dasar HTML5)',
                'notes' => 'Praktikum langsung pembuatan struktur dokumen HTML5 di laboratorium.',
                'is_open' => false,
                'special' => [
                    4 => ['status' => AttendanceStatus::Sick, 'marked_by' => 'student', 'notes' => 'Sakit, surat dokter menyusul'],
                    18 => ['status' => AttendanceStatus::Sick, 'marked_by' => 'student', 'notes' => 'Kurang enak badan (UKS)'],
                    24 => ['status' => AttendanceStatus::Excused, 'marked_by' => 'student', 'notes' => 'Izin mengurus administrasi kependudukan'],
                    32 => ['status' => AttendanceStatus::Absent, 'marked_by' => 'teacher', 'notes' => 'Belum hadir saat jam pelajaran'],
                ],
            ],
            [
                'date' => $today->copy()->subDays(2),
                'title' => 'Presensi Kelas X RPL — Pertemuan 4 DDPK (CSS3 & Flexbox)',
                'notes' => 'Praktikum styling halaman profil siswa dengan CSS Flexbox.',
                'is_open' => false,
                'special' => [
                    9 => ['status' => AttendanceStatus::Excused, 'marked_by' => 'student', 'notes' => 'Izin dispensasi kegiatan OSIS'],
                ],
            ],
        ];

        foreach ($sessionsPlan as $plan) {
            /** @var Carbon $date */
            $date = $plan['date'];

            $session = $this->upsertClassDateSession($ddpkClassroom->id, $siti->id, $date, [
                'title' => $plan['title'],
                'opens_at' => $date->copy()->setTime(7, 0),
                'closes_at' => $date->copy()->setTime(15, 30),
                'is_open' => $plan['is_open'],
                'notes' => $plan['notes'],
            ]);

            foreach ($students as $index => $student) {
                $override = $plan['special'][$index] ?? null;
                $status = $override['status'] ?? AttendanceStatus::Present;
                $markedBy = $override['marked_by'] ?? 'student';
                $notes = $override['notes'] ?? null;

                AttendanceRecord::query()->updateOrCreate(
                    [
                        'attendance_session_id' => $session->id,
                        'student_id' => $student->id,
                    ],
                    [
                        'status' => $status,
                        'marked_by' => $markedBy,
                        'marked_by_user_id' => $markedBy === 'teacher' ? $siti->id : $student->id,
                        'notes' => $notes,
                        'checked_in_at' => $date->copy()->setTime(7, 2 + ($index % 22)),
                    ],
                );
            }
        }

        // Active session today: 28 students have checked in, leaving index 0 (ADIA CETTA RAIHANAH - 261755)
        // and the last 6 students available for live check-in demonstration.
        $todaySession = $this->upsertClassDateSession($ddpkClassroom->id, $siti->id, $today, [
            'title' => 'Presensi Harian Kelas X RPL — DDPK & Praktikum Web',
            'opens_at' => $now->copy()->subHours(2),
            'closes_at' => $now->copy()->addHours(10),
            'is_open' => true,
            'notes' => 'Silakan isi kehadiran sebelum praktikum dimulai. Bagi yang sakit/izin wajib mencantumkan keterangan.',
        ]);

        foreach ($students->slice(1, 28) as $index => $student) {
            $status = match ($index) {
                12 => AttendanceStatus::Sick,
                20 => AttendanceStatus::Excused,
                default => AttendanceStatus::Present,
            };

            $notes = match ($index) {
                12 => 'Sakit demam, sedang beristirahat di rumah',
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
                    'marked_by' => 'student',
                    'marked_by_user_id' => $student->id,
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
        Carbon $date,
        array $attributes,
    ): AttendanceSession {
        $existing = AttendanceSession::query()
            ->where('class_code', '10-RPL')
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
            'class_code' => '10-RPL',
            'teacher_id' => $teacherId,
            'session_date' => $date->toDateString(),
            ...$attributes,
        ]);
    }

    /**
     * Generate a minimal valid A4 PDF 1.4 file on local storage so attachments
     * and materials can be downloaded and opened cleanly in any PDF viewer.
     *
     * @param  array<int, string>  $lines
     */
    private function writePdf(string $storagePath, string $heading, array $lines): int
    {
        $escape = static fn (string $text): string => str_replace(
            ['\\', '(', ')'],
            ['\\\\', '\\(', '\\)'],
            preg_replace('/[^\x20-\x7E]/', '-', $text) ?? $text,
        );

        $streamLines = [
            'BT',
            '/F2 14 Tf',
            '50 785 Td',
            '('.$escape('SMK AL-MADANI - PORTAL E-LEARNING MYMADANI').') Tj',
            '/F2 12 Tf',
            '0 -22 Td',
            '('.$escape($heading).') Tj',
            '/F1 10 Tf',
            '0 -12 Td',
            '('.str_repeat('-', 78).') Tj',
        ];

        foreach ($lines as $line) {
            $streamLines[] = '0 -16 Td';
            $streamLines[] = '('.$escape($line).') Tj';
        }

        $streamLines[] = 'ET';
        $stream = implode("\n", $streamLines);
        $streamLength = strlen($stream);

        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
            4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            5 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
            6 => "<< /Length {$streamLength} >>\nstream\n{$stream}\nendstream",
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [];

        foreach ($objects as $id => $body) {
            $offsets[$id] = strlen($pdf);
            $pdf .= "{$id} 0 obj\n{$body}\nendobj\n";
        }

        $xrefOffset = strlen($pdf);
        $count = count($objects) + 1;
        $pdf .= "xref\n0 {$count}\n";
        $pdf .= "0000000000 65535 f \n";

        foreach ($offsets as $offset) {
            $pdf .= sprintf("%010d 00000 n \n", $offset);
        }

        $pdf .= "trailer\n<< /Size {$count} /Root 1 0 R >>\nstartxref\n{$xrefOffset}\n%%EOF\n";

        Storage::disk('local')->put($storagePath, $pdf);

        return strlen($pdf);
    }
}
