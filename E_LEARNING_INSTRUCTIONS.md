# Instruksi & Spesifikasi Pembuatan Website E-Learning

Dokumen ini berfungsi sebagai panduan teknis dan instruksi implementasi untuk membangun aplikasi web **E-Learning** dengan dua peran utama (**Guru** dan **Siswa**) di atas repositori Laravel + React (Inertia.js) yang sudah tersedia.

---

## 1. Ringkasan Fitur & Peran Pengguna (Roles)

Website ini memiliki **2 role utama**:

### A. Guru (`teacher`)

1. **Manajemen Kelas / Mata Pelajaran**
    - Membuat dan mengelola kelas (nama kelas, deskripsi, kode unik kelas untuk diikuti siswa).
    - Melihat daftar siswa yang bergabung di dalam kelas.
2. **Manajemen Absensi (Guru ke Siswa)**
    - Membuat dan membuka **Sesi Absensi** (judul pertemuan, tanggal, waktu buka & tutup).
    - Melakukan absensi langsung kepada siswa (menandai status tiap siswa: **Hadir**, **Izin**, **Sakit**, atau **Alpha** — termasuk dukungan input massal / checklist per kelas).
    - Melihat status siswa yang sudah melakukan absensi mandiri maupun yang belum absen, serta mengubah/memvalidasi status absensi siswa.
    - Menutup sesi absensi dan melihat rekap kehadiran per pertemuan atau per siswa.
3. **Manajemen Tugas (Form Tugas)**
    - Membuat form tugas untuk siswa di kelas tertentu (judul tugas, deskripsi/instruksi, tenggat waktu / deadline, nilai maksimal, opsi pengumpulan terlambat, serta lampiran materi/soal opsional).
    - Mengedit, mempublikasikan/menarik kembali, atau menghapus tugas.
    - Melihat daftar pengumpulan tugas dari siswa (status: sudah mengumpulkan, terlambat, belum mengumpulkan).
    - Mengunduh file jawaban siswa, melihat teks jawaban/tautan, serta memberikan **nilai** dan **catatan feedback**.

### B. Siswa (`student`)

1. **Kelas Saya**
    - Bergabung ke kelas menggunakan **Kode Kelas** yang diberikan guru.
    - Melihat daftar kelas yang diikuti beserta ringkasan absensi dan tugas.
2. **Absensi Mandiri**
    - Melihat daftar sesi absensi yang sedang **dibuka** oleh guru pada kelas yang diikuti.
    - Melakukan absensi sendiri selama sesi aktif (misalnya klik tombol **Absen Hadir**, atau mengajukan **Izin/Sakit** beserta keterangan/catatan singkat).
    - Melihat riwayat kehadiran pribadi (Hadir, Terlambat, Izin, Sakit, Alpha) untuk setiap pertemuan.
3. **Melihat & Mengirim Tugas**
    - Melihat daftar tugas yang diberikan guru beserta statusnya (_Belum Dikumpulkan_, _Sudah Dikumpulkan_, _Terlambat_, _Sudah Dinilai_) dan batas waktu pengumpulan.
    - Mengirimkan jawaban tugas melalui form pengumpulan (input teks jawaban, unggah file dokumen/gambar/PDF, dan/atau tautan eksternal).
    - Memperbarui pengumpulan sebelum tenggat waktu (jika belum dinilai), serta melihat nilai dan feedback dari guru setelah dinilai.

---

## 2. Konteks Teknologi Repositori Saat Ini

Spesifikasi berikut menyesuaikan stack yang sudah terpasang pada proyek ini:

- **Backend**: PHP `^8.3`, Laravel Framework `^13.17`, Laravel Fortify `^1.37.2`, Laravel Wayfinder `^0.1.14`
- **Frontend**: React `^19.2.0`, Inertia.js (`@inertiajs/react` `^3.0.0`, `inertiajs/inertia-laravel` `^3.0`), TypeScript `^5.7.2`
- **UI & Styling**: Tailwind CSS `^4.0.0`, Radix UI primitives (`dialog`, `select`, `dropdown-menu`, `checkbox`, dll.), `lucide-react`, `sonner` (toast)
- **Database Default**: SQLite (`database/database.sqlite` pada `.env.example`, kompatibel dengan MySQL/PostgreSQL via migrasi standar Laravel)
- **Quality Tools**:
    - PHP: Laravel Pint (`composer run lint`), Larastan/PHPStan (`composer run types:check`), PHPUnit (`php artisan test`)
    - Frontend: Vite+ check (`npm run check`), TypeScript check (`npm run types:check`)
    - Gabungan CI: `composer run ci:check`

---

## 3. Arsitektur & Skema Database

### A. Perubahan pada Tabel `users`

Tambahkan migrasi baru untuk menambahkan kolom `role` (dan identitas opsional seperti `identity_number` untuk NIP/NIS):

- `role`: `string` (`'teacher'` | `'student'`), default `'student'`, terindeks (`index()`).
- `identity_number`: `string` nullable (NIP untuk guru / NIS untuk siswa).

### B. Tabel `classrooms` (Kelas / Mata Pelajaran)

- `id`: bigIncrements
- `teacher_id`: foreignId ke `users` (`cascadeOnDelete`)
- `name`: string (contoh: `"Matematika XI-A"`)
- `subject`: string nullable (contoh: `"Matematika"`)
- `code`: string(10) unique (kode acak untuk siswa bergabung ke kelas)
- `description`: text nullable
- `timestamps`

### C. Tabel `classroom_student` (Relasi Siswa & Kelas)

- `id`: bigIncrements
- `classroom_id`: foreignId ke `classrooms` (`cascadeOnDelete`)
- `student_id`: foreignId ke `users` (`cascadeOnDelete`)
- `joined_at`: timestamp
- Unique constraint: `['classroom_id', 'student_id']`

### D. Tabel `attendance_sessions` (Sesi Absensi oleh Guru)

- `id`: bigIncrements
- `classroom_id`: foreignId ke `classrooms` (`cascadeOnDelete`)
- `teacher_id`: foreignId ke `users` (`cascadeOnDelete`)
- `title`: string (contoh: `"Pertemuan 1 - Aljabar Linear"`)
- `session_date`: date
- `opens_at`: timestamp nullable
- `closes_at`: timestamp nullable
- `is_open`: boolean default `true`
- `notes`: text nullable
- `timestamps`

### E. Tabel `attendance_records` (Catatan Kehadiran Siswa)

- `id`: bigIncrements
- `attendance_session_id`: foreignId ke `attendance_sessions` (`cascadeOnDelete`)
- `student_id`: foreignId ke `users` (`cascadeOnDelete`)
- `status`: string (`'present'` | `'late'` | `'excused'` | `'sick'` | `'absent'`)
- `marked_by`: string (`'teacher'` | `'student'`)
- `marked_by_user_id`: foreignId nullable ke `users` (`nullOnDelete`)
- `notes`: text nullable (alasan izin/sakit atau catatan guru)
- `checked_in_at`: timestamp nullable
- `timestamps`
- Unique constraint: `['attendance_session_id', 'student_id']`

### F. Tabel `assignments` (Form Tugas yang Dibuat Guru)

- `id`: bigIncrements
- `classroom_id`: foreignId ke `classrooms` (`cascadeOnDelete`)
- `teacher_id`: foreignId ke `users` (`cascadeOnDelete`)
- `title`: string
- `description`: text (instruksi pengerjaan tugas)
- `attachment_path`: string nullable (file soal/materi opsional)
- `attachment_name`: string nullable
- `due_at`: timestamp nullable
- `max_score`: unsignedInteger default `100`
- `submission_type`: string default `'any'` (`'file'` | `'text'` | `'link'` | `'any'`)
- `allow_late_submission`: boolean default `true`
- `is_published`: boolean default `true`
- `timestamps`

### G. Tabel `assignment_submissions` (Pengumpulan Tugas oleh Siswa)

- `id`: bigIncrements
- `assignment_id`: foreignId ke `assignments` (`cascadeOnDelete`)
- `student_id`: foreignId ke `users` (`cascadeOnDelete`)
- `answer_text`: longText nullable
- `external_url`: string nullable
- `file_path`: string nullable
- `file_name`: string nullable
- `file_size`: unsignedBigInteger nullable
- `submitted_at`: timestamp
- `is_late`: boolean default `false`
- `score`: unsignedInteger nullable
- `feedback`: text nullable
- `graded_at`: timestamp nullable
- `graded_by`: foreignId nullable ke `users` (`nullOnDelete`)
- `timestamps`
- Unique constraint: `['assignment_id', 'student_id']`

---

## 4. Rancangan Backend (Laravel 13)

### A. Enums (`app/Enums/`)

Buat PHP Backed Enum agar status dan role konsisten di backend:

1. `App\Enums\UserRole`:
    - `Teacher = 'teacher'`
    - `Student = 'student'`
2. `App\Enums\AttendanceStatus`:
    - `Present = 'present'` (Hadir)
    - `Late = 'late'` (Terlambat)
    - `Excused = 'excused'` (Izin)
    - `Sick = 'sick'` (Sakit)
    - `Absent = 'absent'` (Alpha)

### B. Models & Relasi (`app/Models/`)

- `User`:
    - Tambahkan `'role'` dan `'identity_number'` ke `#[Fillable(...)]`, cast `'role' => UserRole::class`.
    - Helper: `isTeacher(): bool`, `isStudent(): bool`.
    - Relasi: `taughtClassrooms()`, `enrolledClassrooms()`, `attendanceRecords()`, `assignmentSubmissions()`.
- `Classroom`:
    - Relasi: `teacher()`, `students()`, `attendanceSessions()`, `assignments()`.
- `AttendanceSession`:
    - Relasi: `classroom()`, `teacher()`, `records()`.
    - Method helper: `isCurrentlyOpen(): bool` (cek `is_open` dan rentang `opens_at`–`closes_at` jika diisi).
- `AttendanceRecord`:
    - Relasi: `session()`, `student()`, `markedByUser()`.
    - Cast `'status' => AttendanceStatus::class`, `'checked_in_at' => 'datetime'`.
- `Assignment`:
    - Relasi: `classroom()`, `teacher()`, `submissions()`.
    - Cast `'due_at' => 'datetime'`, `'allow_late_submission' => 'boolean'`, `'is_published' => 'boolean'`.
- `AssignmentSubmission`:
    - Relasi: `assignment()`, `student()`, `grader()`.
    - Cast `'submitted_at' => 'datetime'`, `'graded_at' => 'datetime'`, `'is_late' => 'boolean'`.

### C. Autentikasi, Middleware & Otorisasi

1. **Registrasi (`app/Actions/Fortify/CreateNewUser.php`)**:
    - Izinkan pemilihan role saat registrasi (`teacher` atau `student` via validasi `Rule::enum(UserRole::class)`), atau sediakan default `student` dan seeder akun demo guru & siswa.
    - Update juga `resources/js/pages/auth/register.tsx` bila pemilihan role tersedia di form register.
2. **Shared Inertia Props (`app/Http/Middleware/HandleInertiaRequests.php`)**:
    - Pastikan `auth.user` mengirim field `id`, `name`, `email`, `role`, `identity_number` ke frontend.
3. **Middleware Role (`app/Http/Middleware/EnsureUserHasRole.php`)**:
    - Daftarkan alias `'role'` di `bootstrap/app.php` (misal `role:teacher` dan `role:student`).
    - Kembalikan `403 Forbidden` jika user mengakses route milik role lain.
4. **Laravel Policies (`app/Policies/`)**:
    - `ClassroomPolicy`: hanya guru pemilik kelas yang boleh mengedit/menghapus kelas; siswa hanya bisa melihat kelas yang ia ikuti.
    - `AttendanceSessionPolicy`: hanya guru pemilik kelas yang boleh membuka/menutup sesi dan mengisi absensi siswa; siswa hanya bisa absen pada kelas yang diikutinya saat sesi masih terbuka.
    - `AssignmentPolicy`: hanya guru pemilik kelas yang boleh membuat/mengubah/menghapus tugas; siswa hanya bisa melihat tugas yang `is_published = true` di kelasnya.
    - `AssignmentSubmissionPolicy`: siswa hanya boleh mengirim/mengedit pengumpulan miliknya sendiri dan hanya boleh mengunduh file miliknya; guru pemilik kelas boleh melihat semua pengumpulan, mengunduh file, dan memberi nilai.

### D. Rancangan Routing (`routes/web.php`)

Gunakan middleware `['auth', 'verified']`:

#### Route Umum (Semua Role Terautentikasi)

- `GET /dashboard` → `DashboardController` (merender data ringkasan sesuai role: guru vs siswa)
- `GET /assignments/{assignment}/attachment` → Download lampiran soal dari guru (cek Policy)
- `GET /submissions/{submission}/download` → Download file jawaban siswa (cek Policy)

#### Route Khusus Guru (`middleware('role:teacher')`, prefix `/teacher`, name `teacher.`)

- **Kelas**:
    - `GET /teacher/classrooms` → daftar kelas guru
    - `POST /teacher/classrooms` → buat kelas baru
    - `GET /teacher/classrooms/{classroom}` → detail kelas (daftar siswa, sesi absensi, daftar tugas)
    - `PATCH /teacher/classrooms/{classroom}` / `DELETE /teacher/classrooms/{classroom}`
- **Absensi (Guru melakukan absensi ke siswa)**:
    - `GET /teacher/attendance` → daftar seluruh sesi absensi milik guru
    - `POST /teacher/classrooms/{classroom}/attendance` → buat & buka sesi absensi baru
    - `GET /teacher/attendance/{attendanceSession}` → halaman pengisian absensi siswa dalam sesi tersebut
    - `PATCH /teacher/attendance/{attendanceSession}/toggle` → buka/tutup sesi absensi
    - `POST /teacher/attendance/{attendanceSession}/mark` → guru menandai/memperbarui status absensi siswa (mendukung bulk update beberapa siswa sekaligus)
- **Tugas (Guru membuat form tugas & menilai)**:
    - `GET /teacher/assignments` → daftar semua tugas yang dibuat guru
    - `GET /teacher/assignments/create` → form pembuatan tugas baru
    - `POST /teacher/assignments` → simpan tugas baru (+ upload lampiran opsional)
    - `GET /teacher/assignments/{assignment}` → detail tugas & daftar pengumpulan seluruh siswa di kelas
    - `GET /teacher/assignments/{assignment}/edit` & `PATCH /teacher/assignments/{assignment}` → edit tugas
    - `DELETE /teacher/assignments/{assignment}` → hapus tugas
    - `POST /teacher/submissions/{submission}/grade` → simpan nilai & feedback untuk pengumpulan siswa

#### Route Khusus Siswa (`middleware('role:student')`, prefix `/student`, name `student.`)

- **Kelas**:
    - `GET /student/classrooms` → daftar kelas yang diikuti siswa
    - `POST /student/classrooms/join` → gabung kelas menggunakan `code`
    - `GET /student/classrooms/{classroom}` → detail kelas (ringkasan sesi absensi & tugas)
- **Absensi (Siswa melakukan absensi mandiri)**:
    - `GET /student/attendance` → daftar sesi absensi yang sedang dibuka & riwayat absensi siswa
    - `POST /student/attendance/{attendanceSession}/check-in` → siswa melakukan absensi pada sesi yang terbuka (status `present` / `excused` / `sick` + catatan opsional)
- **Tugas (Siswa melihat & mengirim tugas)**:
    - `GET /student/assignments` → daftar semua tugas dari kelas yang diikuti
    - `GET /student/assignments/{assignment}` → detail form tugas, status pengumpulan, form kirim/perbarui jawaban, dan hasil penilaian
    - `POST /student/assignments/{assignment}/submit` → kirim atau perbarui jawaban tugas (teks, link, dan/atau upload file)

### E. Penyimpanan File (File Upload & Security)

- Simpan file lampiran tugas dan file jawaban siswa ke disk `local` (`storage/app/private/assignments/...` dan `storage/app/private/submissions/...`) **bukan** langsung ke folder publik tanpa otorisasi.
- Gunakan route download controller khusus yang mengecek Policy sebelum memanggil `Storage::disk('local')->download(...)`.
- Validasi upload di Form Request: batasi ekstensi yang aman (`pdf,doc,docx,ppt,pptx,xls,xlsx,txt,zip,jpg,jpeg,png`) dan ukuran maksimum (misal `max:10240` untuk 10 MB).

---

## 5. Rancangan Frontend (React + TypeScript + Inertia.js v3)

### A. Navigasi & Layout (`resources/js/components/app-sidebar.tsx`)

Sesuaikan menu sidebar secara dinamis berdasarkan `auth.user.role`:

- **Menu Guru**:
    - Dashboard (`/dashboard`)
    - Kelas Saya (`/teacher/classrooms`)
    - Absensi Siswa (`/teacher/attendance`)
    - Manajemen Tugas (`/teacher/assignments`)
- **Menu Siswa**:
    - Dashboard (`/dashboard`)
    - Kelas Saya (`/student/classrooms`)
    - Absensi (`/student/attendance`)
    - Tugas Saya (`/student/assignments`)

### B. Halaman & Komponen UI Utama (`resources/js/pages/`)

Gunakan komponen UI yang sudah ada di `resources/js/components/ui/` (`card`, `button`, `input`, `label`, `select`, `badge`, `dialog`, `checkbox`, `separator`, `sonner`) serta ikon dari `lucide-react`:

1. **`dashboard.tsx`**:
    - **Tampilan Guru**: Kartu statistik (Total Kelas, Total Siswa, Sesi Absensi Aktif, Tugas Menunggu Penilaian), akses cepat _Buat Sesi Absensi_ dan _Buat Form Tugas_.
    - **Tampilan Siswa**: Kartu statistik (Kelas Diikuti, Persentase Kehadiran, Tugas Belum Dikumpulkan), daftar sesi absensi yang sedang dibuka (dengan tombol langsung _Absen_), dan daftar tugas mendekati tenggat waktu.
2. **Modul Guru**:
    - `teacher/classrooms/index.tsx` & `show.tsx`: Buat kelas via modal/dialog, salin kode kelas dengan satu klik, lihat tab Siswa / Absensi / Tugas.
    - `teacher/attendance/index.tsx`: Daftar sesi absensi, filter berdasarkan kelas, status _Dibuka_ / _Ditutup_.
    - `teacher/attendance/show.tsx`: Tabel daftar seluruh siswa di kelas tersebut dengan tombol/selector cepat status (`Hadir`, `Izin`, `Sakit`, `Alpha`), kolom keterangan (`Siswa` vs `Guru`), catatan, dan tombol _Simpan Semua Absensi_ serta toggle _Buka/Tutup Sesi_.
    - `teacher/assignments/create.tsx` & `edit.tsx`: Form pembuatan tugas lengkap (pilih kelas, judul, instruksi, deadline datetime picker, nilai maksimal, tipe pengumpulan, upload lampiran opsional, toggle publikasi).
    - `teacher/assignments/show.tsx`: Informasi tugas + tabel daftar seluruh siswa beserta status pengumpulan, waktu submit (termasuk badge _Terlambat_ jika melewati deadline), link download file jawaban, serta modal/inline form untuk input **Nilai** dan **Feedback**.
3. **Modul Siswa**:
    - `student/classrooms/index.tsx` & `show.tsx`: Form/dialog input _Kode Kelas_ untuk bergabung, kartu daftar kelas.
    - `student/attendance/index.tsx`: Bagian atas menampilkan **Sesi Absensi Aktif Sekarang** (kartu dengan pilihan status Hadir / Izin / Sakit, input catatan opsional jika Izin/Sakit, tombol _Kirim Absensi_), bagian bawah menampilkan tabel **Riwayat Absensi**.
    - `student/assignments/index.tsx`: Daftar tugas dengan filter status (_Semua_, _Belum Dikerjakan_, _Sudah Dikumpulkan_, _Dinilai_) dan indikator badge warna.
    - `student/assignments/show.tsx`: Menampilkan detail instruksi tugas dari guru, tombol unduh lampiran soal (jika ada), batas waktu, form pengumpulan tugas (textarea jawaban, input link opsional, file dropzone/input upload dengan progress & error handling), serta kartu hasil **Nilai & Feedback Guru** bila sudah dinilai.

### C. TypeScript Types (`resources/js/types/`)

- Perbarui `resources/js/types/auth.ts` agar tipe `User` memiliki:
    ```ts
    export type UserRole = 'teacher' | 'student';
    ```
    dan properti `role: UserRole`, `identity_number?: string | null`.
- Buat `resources/js/types/elearning.ts` untuk mendefinisikan interface `Classroom`, `AttendanceSession`, `AttendanceRecord`, `Assignment`, dan `AssignmentSubmission`.
- Gunakan route helper yang dihasilkan Laravel Wayfinder (`@/actions/...` atau `@/routes/...`) atau jalankan build/dev server agar Wayfinder ter-generate otomatis.

---

## 6. Rencana Pengujian & Seed Data

### A. Database Seeder (`database/seeders/`)

Buat `ELearningSeeder` (atau tambahkan ke `DatabaseSeeder`) yang menyediakan akun siap uji:

- 1 akun **Guru** (misal `guru@elearning.test`, role `teacher`)
- 3–5 akun **Siswa** (misal `siswa1@elearning.test` s.d. `siswa5@elearning.test`, role `student`)
- 1–2 contoh **Kelas**, **Sesi Absensi** (1 aktif, 1 selesai), dan **Tugas** contoh agar tampilan langsung dapat diuji setelah migrasi.

### B. Automated Feature Tests (`tests/Feature/`)

Wajib menulis pengujian PHPUnit untuk skenario inti berikut:

1. **Role & Access Control**:
    - Siswa tidak bisa mengakses endpoint `/teacher/*` (status `403`).
    - Guru tidak bisa mengakses endpoint `/student/*` (status `403`).
    - User yang belum login diarahkan ke halaman login.
2. **Alur Kelas**:
    - Guru dapat membuat kelas dan menghasilkan kode unik.
    - Siswa dapat bergabung ke kelas menggunakan kode yang valid dan ditolak jika kode salah.
3. **Alur Absensi**:
    - Guru dapat membuka sesi absensi untuk kelasnya dan mengabsenkan siswa (Hadir/Izin/Sakit/Alpha).
    - Siswa yang terdaftar di kelas dapat melakukan absensi mandiri saat sesi terbuka, dan ditolak jika sesi sudah ditutup atau bukan anggota kelas.
    - Siswa tidak dapat melakukan absensi ganda untuk sesi yang sama (terupdate atau ditolak sesuai aturan).
4. **Alur Tugas & Pengumpulan**:
    - Guru dapat membuat form tugas (termasuk validasi deadline & upload lampiran).
    - Siswa yang terdaftar di kelas dapat mengirim tugas (teks/file) dan mengunduh lampiran soal.
    - Siswa dari kelas lain tidak dapat melihat tugas maupun mengunduh file pengumpulan siswa lain (`403`).
    - Guru dapat menilai dan memberi feedback pada pengumpulan siswa.

---

## 7. Urutan Langkah Implementasi (Checklist)

Saat mulai membangun website nanti, ikuti urutan bertahap berikut:

- [ ] **Tahap 1 — Fondasi Role & User**: Tambah enum `UserRole` & `AttendanceStatus`, migrasi kolom `role` dan `identity_number` di `users`, middleware `EnsureUserHasRole`, update `HandleInertiaRequests`, update `CreateNewUser` & halaman `register.tsx`, serta update `auth.ts`.
- [ ] **Tahap 2 — Manajemen Kelas**: Buat migrasi & model `Classroom` + pivot `classroom_student`, `ClassroomPolicy`, controller guru & siswa, serta halaman UI kelas.
- [ ] **Tahap 3 — Fitur Absensi**: Buat migrasi & model `AttendanceSession` + `AttendanceRecord`, `AttendanceSessionPolicy`, Form Requests, controller absensi guru (buka/tutup sesi & absenkan siswa) dan absensi mandiri siswa, serta halaman UI absensi.
- [ ] **Tahap 4 — Fitur Tugas & Penilaian**: Buat migrasi & model `Assignment` + `AssignmentSubmission`, `AssignmentPolicy` & `AssignmentSubmissionPolicy`, upload & download file terproteksi, controller tugas guru (buat form tugas & nilai) dan pengumpulan siswa, serta halaman UI tugas.
- [ ] **Tahap 5 — Dashboard & Navigasi**: Perbarui `app-sidebar.tsx` dan `dashboard.tsx` sesuai role, tambahkan notifikasi toast (`sonner`) untuk setiap aksi sukses/gagal.
- [ ] **Tahap 6 — Seeder, Testing & Verifikasi Akhir**: Buat seeder akun demo, lengkapi feature test di `tests/Feature/`, lalu jalankan:
    - `composer run lint`
    - `composer run ci:check` (menjalankan `npm run check`, `npm run types:check`, `pint --parallel --test`, `phpstan analyse`, dan `php artisan test`)

---

## 8. Aturan Tambahan Saat Eksekusi

1. Gunakan **Form Requests** untuk semua validasi input backend dan **Policies** untuk memastikan guru hanya mengelola kelas miliknya dan siswa hanya mengakses kelas yang ia ikuti.
2. Pastikan setiap perubahan kode PHP lulus `pint` dan `phpstan` (level proyek pada `phpstan.neon`), serta kode React/TypeScript lulus `tsc --noEmit` dan `vp check`.
3. Jangan menyimpan file tugas yang diunggah siswa ke direktori publik tanpa pemeriksaan otorisasi.
