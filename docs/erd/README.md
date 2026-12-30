# ERD Database E-Learning Al-Madani

Diagram ERD untuk skema database aplikasi E-Learning (mode presensi/absensi).

## File

- `e-learning.erd.json` — file ERD Editor (ekstensi **ERD Editor** di Antigravity IDE / VS Code).
- `e-learning-lrs.drawio` — diagram **LRS (Logical Record Structure)** untuk dibuka dengan ekstensi **Draw.io Integration**.
- `e-learning.mmd` — diagram Mermaid (`erDiagram`), bisa dirender di GitHub, VS Code, atau <https://mermaid.live>.

## Cara membuka LRS di Draw.io

1. Pastikan ekstensi **Draw.io Integration** (`hediet.vscode-drawio`) sudah terpasang di Antigravity IDE.
2. Buka file `docs/erd/e-learning-lrs.drawio` — file akan langsung terbuka sebagai diagram yang bisa diedit.
3. Setiap tabel digambar sebagai record box; kolom PK digarisbawahi dan ditandai **PK**, kolom relasi ditandai **FK**, dan kolom unik ditandai **UK**. Garis relasi menghubungkan PK ke FK dengan label `1` dan `N`.
4. Export ke PNG/SVG/PDF lewat menu Draw.io bila perlu untuk lampiran laporan.

## Cara membuka di ERD Editor

1. Buka folder project di Antigravity IDE.
2. Buka file `docs/erd/e-learning.erd.json`.
3. Jika terbuka sebagai teks JSON, klik kanan file → **Open With...** → pilih **ERD Editor**, atau jalankan perintah **vuerd: Open ERD Editor** dari Command Palette.
4. File bisa diedit langsung secara visual lalu disimpan (Ctrl+S).

## Isi diagram

Tabel domain yang ditampilkan:

- `users` — akun guru & siswa (role, NIS/NIP, wali kelas, flag koordinator absensi & pengelola jadwal).
- `classrooms` — kelas/mata pelajaran yang diampu guru, termasuk kode rombel dan slot jadwal (`schedule_slots`).
- `classroom_student` — relasi many-to-many siswa terdaftar di kelas.
- `attendance_sessions` — sesi absensi harian per kelas.
- `attendance_records` — status kehadiran siswa per sesi.

Relasi:

- `users` 1 — N `classrooms` (`teacher_id`)
- `users` 1 — N `classroom_student` (`student_id`)
- `classrooms` 1 — N `classroom_student` (`classroom_id`)
- `classrooms` 1 — N `attendance_sessions` (`classroom_id`)
- `users` 1 — N `attendance_sessions` (`teacher_id`)
- `attendance_sessions` 1 — N `attendance_records` (`attendance_session_id`)
- `users` 1 — N `attendance_records` (`student_id`)
- `users` 0..1 — N `attendance_records` (`marked_by_user_id`, nullable, ON DELETE SET NULL)

## Catatan

- Diagram mengikuti skema aplikasi saat ini (tanpa tabel tugas/kuis/materi). Migrasi
  `2026_12_21_000001_drop_elearning_tables.php` yang menghapus tabel-tabel lama tersebut
  masih berstatus **pending** di database lokal.
- Tabel infrastruktur Laravel (`sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`,
  `failed_jobs`, `passkeys`, `password_reset_tokens`, `migrations`) tidak digambar agar
  fokus ke domain aplikasi.
- Relasi `users.homeroom_class_code` dan `attendance_sessions.class_code` ke kode rombel
  bersifat logis (bukan foreign key), jadi tidak digambar sebagai garis relasi.
