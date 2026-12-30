# Portal Absensi & Jadwal SMKS Al-Madani Pontianak

Sistem informasi berbasis web untuk pengelolaan presensi harian siswa berbasis **QR Code 2D / Barcode NIS** dan manajemen jadwal pelajaran mingguan di **SMKS Al-Madani Pontianak** (Program Keahlian Rekayasa Perangkat Lunak / RPL dan Teknik Komputer & Jaringan / TKJ). Proyek ini dikembangkan untuk mendigitalkan pencatatan kehadiran harian, meminimalkan manipulasi presensi, mempercepat deteksi dini ketidakhadiran siswa bagi Bimbingan Konseling (BK), serta menghasilkan rekapitulasi semester berformat Excel resmi sekolah.

---

## Fitur Utama

- **Absensi QR Code 2D / Barcode NIS & Scanner Kamera Langsung**
    - Setiap siswa memiliki kartu identitas digital berformat **QR Code 2D** berdasarkan Nomor Induk Siswa (NIS).
    - Pemindaian barcode langsung melalui kamera perangkat guru/koordinator di browser menggunakan `@zxing/library` (`navigator.mediaDevices.getUserMedia`), dilengkapi umpan balik suara (_beep_), pemilihan kamera depan/belakang, _mirror preview_, serta dukungan _fallback_ scanner barcode USB maupun input NIS manual.
    - Pembatasan satu sesi presensi harian per rombongan belajar per tanggal agar tidak terjadi duplikasi pencatatan antar guru mata pelajaran.
- **Proteksi Anti-Manipulasi (Akun Siswa _Read-Only_)**
    - Seluruh pencatatan dan perubahan status kehadiran (`Hadir`, `Sakit`, `Izin`, `Alpha`) sepenuhnya dikendalikan oleh akun Guru atau Koordinator Absensi.
    - Akun siswa bersifat _read-only_: siswa hanya dapat menampilkan barcode NIS pribadi, melihat jadwal pelajaran kelasnya, dan memantau riwayat serta persentase kehadirannya sendiri.
- **Role-Based Access Control (RBAC) Sesuai Struktur Sekolah**
    - **6 Wali Kelas** (`10-RPL`, `10-TKJ`, `11-RPL`, `11-TKJ`, `12-RPL`, `12-TKJ`): mencatat absensi serta mengakses rekapitulasi kehadiran semester dan indikator peringatan dini khusus kelas perwaliannya.
    - **Koordinator Absensi**: memiliki hak akses lintas seluruh kelas (`10-RPL` s.d. `12-TKJ`) untuk membuka sesi presensi harian, memantau kehadiran seluruh siswa, dan mengekspor rekap gabungan **Semua Kelas**.
    - **Pengelola Jadwal**: mengelola jadwal pelajaran mingguan seluruh rombongan belajar serta mengelola akun guru dan siswa (tambah, ubah, hapus, dan reset password).
    - **Guru Mata Pelajaran**: membuka dan memindai sesi absensi harian pada kelas yang diampu serta melihat jadwal mengajar.
    - **Siswa**: melihat kartu barcode NIS, melihat/mencetak jadwal pelajaran mingguan kelas, dan memantau rekap kehadiran pribadi.
- **Indikator Peringatan Dini Ketidakhadiran untuk BK**
    - Sistem secara otomatis menandai siswa dengan akumulasi ketidakhadiran tanpa keterangan (**Alpha**) pada rekapitulasi:
        - **`Alpha >= 3`**: indikator peringatan dini (_Perlu Perhatian_ / pembinaan awal wali kelas).
        - **`Alpha >= 5`**: indikator kritis (_Tindak Lanjut BK / Panggilan Orang Tua_).
- **Cetak Jadwal Pelajaran Mingguan**
    - Tampilan jadwal pelajaran mingguan terstruktur per hari dan jam pelajaran yang siap dicetak (_print-friendly_) langsung dari browser.
- **Ekspor Rekapitulasi Semester ke Excel (`.xlsx`) 24 Kolom Format Resmi Sekolah**
    - Menghasilkan dokumen `.xlsx` asli (**24 kolom**, kolom `A` sampai `X`) sesuai tata letak laporan resmi SMKS Al-Madani Pontianak:
        - Kolom identitas (`NO`, `NAMA LENGKAP`, `Kelas`).
        - Rincian bulanan `S` (Sakit), `I` (Izin), dan `A` (Alpha) untuk **6 bulan** penuh dalam satu semester (Semester Ganjil: Juli–Desember; Semester Genap: Januari–Juni) = 18 kolom.
        - Kolom akumulasi `JUMLAH` total `S`, `I`, dan `A` di akhir semester = 3 kolom.

---

## Tech Stack

| Lapisan               | Teknologi                                                                        |
| :-------------------- | :------------------------------------------------------------------------------- |
| **Bahasa & Runtime**  | PHP 8.3+, Node.js 20+                                                            |
| **Backend Framework** | Laravel 13, Laravel Fortify (Autentikasi), Laravel Wayfinder                     |
| **Frontend Stack**    | Inertia.js v3, React 19, TypeScript 5                                            |
| **Styling & UI**      | Tailwind CSS v4, Radix UI Primitives, Lucide React Icons                         |
| **QR / Barcode**      | `qrcode-generator` (QR Code 2D) & `@zxing/library` (Multi-format Camera Decoder) |
| **Database**          | SQLite (default pengembangan lokal) / MySQL & MariaDB (produksi)                 |
| **Testing & QA**      | PHPUnit 12, Larastan (PHPStan), Laravel Pint                                     |

---

## Langkah Instalasi Lokal

Pastikan perangkat telah terpasang **PHP >= 8.3** (dengan ekstensi `pdo_sqlite` / `pdo_mysql`, `zip`, `mbstring`, `xml`), **Composer**, dan **Node.js & NPM**.

1. **Clone repositori dan masuk ke direktori proyek**

    ```bash
    git clone https://github.com/sevenzeus303-oss/E-Learning-Smk-Al-Madani.git
    cd E-Learning-Smk-Al-Madani
    ```

2. **Pasang dependensi PHP dan JavaScript**

    ```bash
    composer install
    npm install
    ```

3. **Salin file konfigurasi environment**

    ```bash
    # Linux / macOS / Git Bash
    cp .env.example .env

    # Windows PowerShell
    Copy-Item .env.example .env
    ```

4. **Generate application key**

    ```bash
    php artisan key:generate
    ```

5. **Siapkan database dan jalankan migrasi beserta seeder**
    - **Menggunakan SQLite (default `.env.example`)**: pastikan file `database/database.sqlite` tersedia.
        ```bash
        # Linux / macOS
        touch database/database.sqlite

        # Windows PowerShell
        if (!(Test-Path database/database.sqlite)) { New-Item -ItemType File -Path database/database.sqlite }
        ```
    - **Menggunakan MySQL / MariaDB (opsional, misalnya Laragon)**: sesuaikan `DB_CONNECTION=mysql`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` pada file `.env`.
    - Jalankan migrasi dan pengisian data awal sekolah (6 kelas, guru, wali kelas, koordinator, jadwal pelajaran riil, dan data demo absensi):
        ```bash
        php artisan migrate:fresh --seed
        ```

6. **Jalankan server pengembangan lokal**
    ```bash
    composer run dev
    ```
    > **Catatan Windows / Laragon:** Jika `composer run dev` mengalami kendala proses konkurensi, jalankan backend dan Vite secara terpisah di dua terminal:
    >
    > ```bash
    > php artisan serve
    > npm run dev
    > ```
    Buka aplikasi di browser melalui `http://127.0.0.1:8000` atau `http://localhost:8000`.

---

## Akun Demo Bawaan Seeder

Setelah menjalankan `php artisan migrate:fresh --seed`, akun berikut siap digunakan untuk pengujian (seluruh akun memiliki password default: **`password`**):

| Peran                   | Nama                           | Email                                 | Keterangan                                                             |
| :---------------------- | :----------------------------- | :------------------------------------ | :--------------------------------------------------------------------- |
| **Koordinator Absensi** | Wery Saputra, S.Pd.,Gr         | `wery.koordinator@smkalmadani.sch.id` | Akses absensi & rekap seluruh kelas (`10-RPL` s.d. `12-TKJ`)           |
| **Pengelola Jadwal**    | Mauludin, A.Md                 | `mauludin.jadwal@smkalmadani.sch.id`  | Kelola jadwal mingguan & kelola akun pengguna                          |
| **Wali Kelas 10-RPL**   | Ponco Prasetyo, S.Pd.,Gr       | `ponco@smkalmadani.sch.id`            | Wali kelas `10-RPL`                                                    |
| **Wali Kelas 10-TKJ**   | Maulidia Dwi Pratiwi, S.Pd.,Gr | `maulidia@smkalmadani.sch.id`         | Wali kelas `10-TKJ`                                                    |
| **Wali Kelas 11-RPL**   | Fiki Widiyanti, S.Pd.,Gr       | `fiki@smkalmadani.sch.id`             | Wali kelas `11-RPL`                                                    |
| **Wali Kelas 11-TKJ**   | Taufik Hidayat, M.Pd.,Gr       | `taufik@smkalmadani.sch.id`           | Wali kelas `11-TKJ`                                                    |
| **Wali Kelas 12-RPL**   | Siti Mustiani, S.Kom           | `siti@smkalmadani.sch.id`             | Wali kelas `12-RPL` & pengampu sesi aktif `10-RPL`                     |
| **Wali Kelas 12-TKJ**   | Susi Lisnasari, S.Pd.,Gr       | `susi@smkalmadani.sch.id`             | Wali kelas `12-TKJ`                                                    |
| **Siswa (10-RPL)**      | ADIA CETTA RAIHANAH            | `261755@smkalmadani.sch.id`           | NIS `261755` (belum dipindai pada sesi aktif hari ini, siap demo scan) |

---

## Menjalankan Pengujian Otomatis

Pastikan manifest aset frontend sudah terbangun (`npm run build`), lalu jalankan seluruh rangkaian _feature test_ dan _unit test_ PHPUnit:

```bash
npm run build
php artisan test
```

Untuk memeriksa validitas tipe TypeScript pada sisi frontend:

```bash
npm run types:check
```

---

## Catatan Deployment Produksi (Wajib HTTPS / SSL)

1. **Wajib Menggunakan HTTPS (SSL/TLS)**
    - Fitur pemindai barcode kamera menggunakan Web API `navigator.mediaDevices.getUserMedia()`. Standar keamanan browser modern **memblokir akses kamera pada koneksi HTTP biasa** selain `localhost` / `127.0.0.1`.
    - Pastikan domain produksi menggunakan sertifikat SSL aktif (`https://...`) dan header keamanan aplikasi mengizinkan kamera untuk origin sendiri (`Permissions-Policy: camera=(self), microphone=(), geolocation=()`).
2. **Konfigurasi Environment Produksi (`.env`)**
    ```dotenv
    APP_NAME="Portal Absensi SMKS Al-Madani"
    APP_ENV=production
    APP_DEBUG=false
    APP_URL=https://absensi.smkalmadani.sch.id
    SESSION_SECURE_COOKIE=true
    SESSION_ENCRYPT=true
    SEED_SCHOOL_DATA=false
    ```
3. **Build Aset & Optimasi Laravel**
    ```bash
    npm run build
    php artisan migrate --force
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    ```
