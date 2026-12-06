# Panduan Database: MySQL & MariaDB

Aplikasi ini mendukung **SQLite** (default development), **MySQL**, dan **MariaDB**.
Untuk hosting production, gunakan **MySQL 8** atau **MariaDB 10.6+**.

## 1. Pilihan database

| Database      | Cocok untuk          | Catatan                                            |
| ------------- | -------------------- | -------------------------------------------------- |
| MySQL 8       | Shared hosting / VPS | Pilihan paling umum, didukung hampir semua hosting |
| MariaDB 10.6+ | cPanel / VPS         | Pengganti MySQL, kompatibel dan ringan             |
| SQLite        | Development / demo   | Tidak disarankan untuk banyak pengguna bersamaan   |

## 2. Membuat database dan user

Jalankan sebagai admin MySQL/MariaDB:

```sql
CREATE DATABASE elearning
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER 'elearning'@'localhost' IDENTIFIED BY 'PASSWORD_KUAT_ANDA';
GRANT ALL PRIVILEGES ON elearning.* TO 'elearning'@'localhost';
FLUSH PRIVILEGES;
```

Di shared hosting/cPanel, database dan user biasanya dibuat lewat menu **MySQL Databases**.
Gunakan nama lengkap yang diberikan hosting, misalnya `cpuser_elearning`.

## 3. Konfigurasi `.env` untuk MySQL

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=elearning
DB_USERNAME=elearning
DB_PASSWORD=PASSWORD_KUAT_ANDA
```

## 4. Konfigurasi `.env` untuk MariaDB

```env
DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=elearning
DB_USERNAME=elearning
DB_PASSWORD=PASSWORD_KUAT_ANDA
```

> `DB_CONNECTION=mariadb` memakai driver `mariadb` bawaan Laravel.
> Jika hosting hanya menyediakan driver `mysql`, gunakan `DB_CONNECTION=mysql` — tetap kompatibel dengan MariaDB.

## 5. Menjalankan migrasi dan data awal

```bash
php artisan config:clear
php artisan migrate --force
php artisan db:seed --force
```

Jika ingin mengulang dari nol **dan menghapus semua data**:

```bash
php artisan migrate:fresh --seed --force
```

> Di production, `db:seed` **tidak** mengisi data sekolah (guru, siswa, kelas)
> kecuali `SEED_SCHOOL_DATA=true` di `.env`. Ini untuk mencegah pembuatan akun
> dengan password default saat deploy.

## 6. Cek koneksi

```bash
php artisan db:show
php artisan migrate:status
```

## 7. Backup

MySQL:

```bash
mysqldump -u elearning -p --single-transaction --routines --triggers elearning > backup-elearning.sql
```

MariaDB:

```bash
mariadb-dump -u elearning -p --single-transaction --routines --triggers elearning > backup-elearning.sql
```

Restore:

```bash
mysql -u elearning -p elearning < backup-elearning.sql
```

Lakukan backup harian dan simpan di lokasi terpisah dari server.

## 8. Menjalankan MySQL/MariaDB lokal dengan Docker

Tersedia `compose.yaml` dengan dua service terpisah.

MySQL 8:

```bash
docker compose --profile mysql up -d
```

MariaDB 11:

```bash
docker compose --profile mariadb up -d
```

Port yang dipakai:

- MySQL: `3307`
- MariaDB: `3308`

Contoh `.env` untuk MySQL Docker:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3307
DB_DATABASE=elearning
DB_USERNAME=elearning
DB_PASSWORD=secret
```

Contoh `.env` untuk MariaDB Docker:

```env
DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3308
DB_DATABASE=elearning
DB_USERNAME=elearning
DB_PASSWORD=secret
```

Hentikan container:

```bash
docker compose --profile mysql down
docker compose --profile mariadb down
```

## 9. Hal penting saat pindah dari SQLite

1. Backup database SQLite lama:
    ```bash
    cp database/database.sqlite database/database.sqlite.backup
    ```
2. Buat database MySQL/MariaDB kosong.
3. Ubah `.env`.
4. Jalankan `php artisan config:clear`.
5. Jalankan `php artisan migrate --seed --force`.

Data lama dari SQLite **tidak otomatis pindah**. Jika sudah ada data production,
lakukan export/import terpisah atau minta bantuan untuk migrasi data.

## 10. Rekomendasi hosting

- PHP 8.2 atau lebih baru
- Ekstensi `pdo_mysql`
- MySQL 8 / MariaDB 10.6+
- SSL gratis
- Backup harian
- Minimal 1 GB RAM untuk VPS kecil
