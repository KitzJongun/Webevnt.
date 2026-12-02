# Eventku — Web Event Management (Decoupled Architecture)

Sistem manajemen event dengan arsitektur terpisah total:

| Folder | Teknologi | Tugas |
|---|---|---|
| `frontend-react/` | React + Vite + Tailwind + React Router + Axios | UI pengunjung, admin, dan petugas |
| `backend-laravel/` | Laravel 13 + MySQL + Sanctum | API utama, auth, event, tiket, check-in |
| `java-service/` | Java 21 + Spring Boot + ZXing | Generate QR Code dan simulasi email |

> **Status:** Bagian 1 (backend) selesai dan sudah diuji. Frontend React menyusul di Bagian 2.

## 1. Prasyarat

- XAMPP (PHP 8.3+ dan MySQL/MariaDB)
- Composer 2
- Node.js 20+ (untuk Bagian 2)
- JDK 21
- Maven 3.9+ **atau** gunakan Maven Wrapper yang sudah disertakan (`mvnw.cmd`)

## 2. Database

Seluruh data aplikasi (user, event, tamu, tiket, dan pembayaran) disimpan dalam satu database **MySQL** bawaan XAMPP dengan nama **`uprak_event`**.

| Item | Nilai |
|---|---|
| DBMS | MySQL / MariaDB (XAMPP) |
| Nama database | `uprak_event` |
| Host : Port | `127.0.0.1:3306` |
| User | `root` |
| Password | *(kosong, default XAMPP)* |
| Charset / Collation | `utf8mb4` / `utf8mb4_unicode_ci` |
| Engine | InnoDB |
| Konfigurasi | `backend-laravel/.env` (prefix `DB_`) |

> Jika MySQL memakai password lain, sesuaikan `DB_USERNAME` dan `DB_PASSWORD` di `backend-laravel/.env`.

### Membuat Database

Jalankan MySQL dari XAMPP, lalu buat database:

```powershell
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS uprak_event CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Cara yang disarankan memakai migration + seeder Laravel (membuat seluruh tabel sekaligus mengisi data contoh):

```powershell
cd C:\xampp\htdocs\uprak-web\backend-laravel
copy .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
```

Alternatif tanpa Composer/Artisan adalah import dump SQL yang tersedia:

| File | Isi |
|---|---|
| `backend-laravel/database/event_management.sql` | 4 tabel inti (`users`, `events`, `tamu`, `personal_access_tokens`) + 2 akun demo |
| `backend-laravel/database/event_management_infinityfree.sql` | Versi untuk hosting InfinityFree |

> Dump SQL hanya berisi skema inti. Untuk skema lengkap (22 tabel, termasuk kategori, wishlist, audit log, dan antrean email) gunakan `php artisan migrate --seed`.

### Tabel Utama

| Tabel | Fungsi |
|---|---|
| `users` | Akun admin & petugas (`role`: `admin` / `petugas`) |
| `events` | Katalog event: judul, slug, kategori, tanggal, harga, kuota, gambar |
| `categories` | Daftar kategori event |
| `tamu` | Data tamu/tiket: `ticket_code`, `qr_token`, status kehadiran & pembayaran |
| `payment_methods` | Metode pembayaran (transfer, QRIS, DANA, OVO, GoPay) |
| `wishlists` | Event yang disimpan/difavoritkan pengunjung |
| `articles` | Artikel/berita yang tampil di frontend |
| `contact_messages` | Pesan dari form kontak |
| `audit_logs` | Riwayat aktivitas admin/petugas |
| `city_images` | Gambar kota untuk halaman depan |
| `bracelet_orders` | Pesanan gelang event |
| `bracelet_descriptions` | Deskripsi/varian gelang |
| `bracelet_settings` | Pengaturan fitur gelang |

Tabel infrastruktur Laravel: `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens`, `password_reset_tokens`, `email_queue`.

### Relasi Penting

- `events` **1 — N** `tamu` lewat `tamu.event_id` (hapus event → tamu ikut terhapus).
- `users` **1 — N** `tamu` lewat `tamu.checked_in_by` (petugas yang melakukan check-in; jika user dihapus → `NULL`).
- `users` **1 — N** `personal_access_tokens` untuk token Sanctum.
- `tamu.ticket_code` dan `tamu.qr_token` (UUID) bersifat unik.
- Status kehadiran `tamu.status`: `belum_hadir` / `hadir`.
- Status pembayaran `tamu.payment_status`: `pending` / `paid` / `failed` / `refunded`.

### Data Awal (Seeder)

`php artisan migrate --seed` menjalankan `UserSeeder`, `EventSeeder`, dan `TamuSeeder`:

- 2 akun demo (admin & petugas)
- 11 event contoh
- Beberapa tamu contoh untuk pengujian check-in

Akun demo:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@eventku.test` | `admin123` |
| Petugas | `petugas@eventku.test` | `petugas123` |

### Reset Database

Perintah berikut menghapus seluruh tabel lalu membuat ulang dari nol beserta data contoh:

```powershell
php artisan migrate:fresh --seed
```

> Hati-hati: semua data lama akan hilang.

### Troubleshooting Database

| Gejala | Penyebab & solusi |
|---|---|
| `SQLSTATE[HY000] [2002] Connection refused` | MySQL belum berjalan — start MySQL di XAMPP Control Panel |
| `Unknown database 'uprak_event'` | Database belum dibuat — jalankan perintah `CREATE DATABASE` di atas |
| `Access denied for user 'root'` | Password MySQL berbeda — sesuaikan `DB_PASSWORD` di `.env` |
| Tabel tidak lengkap setelah import dump | Dump hanya membuat 4 tabel inti — jalankan `php artisan migrate` |

## 2.1 Menjalankan Semua Layanan Sekaligus (disarankan)

Dari root proyek, jalankan:

```powershell
.\start-dev.bat
```

atau langsung PowerShell:

```powershell
.\start-dev.ps1
```

Script akan mengecek port `8081` (Java), `8000` (Laravel), dan `5173` (React). Layanan yang belum berjalan dinyalakan di jendela terpisah, lalu script menunggu sampai semuanya siap dan membuka browser.

Opsi lain:

```powershell
.\start-dev.ps1 -NoBrowser   # tanpa membuka browser
```

## 3. Menjalankan Backend Laravel

```powershell
cd C:\xampp\htdocs\uprak-web\backend-laravel
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve --host=0.0.0.0 --port=8000
```

`php artisan storage:link` wajib dijalankan agar bukti pembayaran di `/storage/payment_proofs/...` bisa dibuka dari halaman admin/petugas. Jika `public/storage` sudah ada sebagai folder kosong, hapus folder itu terlebih dahulu sebelum menjalankan perintah tersebut.

API berjalan di `http://127.0.0.1:8000/api` (lokal) atau `http://<IP-PC>:8000/api` (dari perangkat lain di jaringan yang sama).

## 4. Menjalankan Java Service

JDK 21 wajib terpasang dan `JAVA_HOME` diarahkan ke folder JDK.

```powershell
cd C:\xampp\htdocs\uprak-web\java-service
.\mvnw.cmd spring-boot:run
```

Atau jika Maven sudah ada di PATH:

```powershell
mvn spring-boot:run
```

Java Service berjalan di `http://127.0.0.1:8081` (lokal) atau `http://<IP-PC>:8081` (dari perangkat lain).

Cek kesehatan service:

```powershell
curl.exe http://127.0.0.1:8081/health
```

Hasil simulasi email disimpan sebagai file HTML di:

```text
java-service/emails/
```

### Auto-start dan watchdog (Windows)

Agar Java Service tidak lupa dinyalakan, daftarkan auto-start sekali saja:

```powershell
.\install-java-autostart.ps1 -StartNow
```

Secara default entry dipasang di folder **Startup** Windows (tidak perlu hak admin) dan Java Service otomatis berjalan setiap kali login. Script ini juga menjalankan **watchdog**: jika proses Java berhenti/crash, service dinyalakan ulang otomatis dalam ±5 detik.

Jika terminal dibuka sebagai Administrator, gunakan Task Scheduler agar lebih tahan banting:

```powershell
.\install-java-autostart.ps1 -TaskScheduler -StartNow
```

Perintah terkait:

```powershell
.\java-service\stop-java-service.ps1     # hentikan Java + watchdog
.\install-java-autostart.ps1 -Remove     # hapus auto-start
Get-Content .\java-service\logs\java-service.log -Tail 20
```

## 5. Konfigurasi Penting

File `backend-laravel/.env`:

```env
APP_URL=http://127.0.0.1:8000
APP_TIMEZONE=Asia/Jakarta

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=uprak_event
DB_USERNAME=root
DB_PASSWORD=

FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173
JAVA_SERVICE_URL=http://127.0.0.1:8081
SERVER_HOST=0.0.0.0
SERVER_PORT=8000
```

## 5.1 Menjalankan di Perangkat Lain (LAN)

Agar backend bisa diakses dari perangkat lain di jaringan yang sama:

1. Pastikan `SERVER_HOST=0.0.0.0` di `.env` (sudah di `.env.example`).
2. Jalankan backend:

```powershell
cd C:\xampp\htdocs\uprak-web\backend-laravel
php artisan serve
```

Backend akan listen di `http://0.0.0.0:8000` (semua interface).
3. Cari IP lokal PC server (mis. `192.168.1.10`):

```powershell
ipconfig
```

4. Dari perangkat lain akses `http://192.168.1.10:8000/api`.
5. Frontend React juga harus dijalankan dengan host `0.0.0.0` (sudah di `vite.config.js`), lalu akses `http://192.168.1.10:5173`. Frontend otomatis memanggil backend di host yang sama (`:8000`).
6. Java Service (untuk QR & email) berjalan di `http://0.0.0.0:8081`; backend memanggilnya via `JAVA_SERVICE_URL` (default `http://127.0.0.1:8081` jika satu mesin).
7. Buka firewall Windows untuk port `8000`, `8081`, dan `5173` (atau izinkan `php`, `java`, `node`).

> Catatan: database MySQL tetap berjalan di mesin server; perangkat lain tidak perlu akses database langsung.

## 6. API Contract (Bagian 1)

### Publik

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/login` | Login admin/petugas, mengembalikan Sanctum token |
| GET | `/api/health` | Status database + Java QR Service (`ok: true/false`) |
| GET | `/api/events` | Katalog event + search, kategori, harga, sorting |
| GET | `/api/events/{slug}` | Detail event |
| GET | `/api/categories` | Daftar kategori |
| POST | `/api/checkout` | Buat tiket tamu + minta QR ke Java Service |
| GET | `/api/tickets/{qr_token}` | Ambil detail tiket + QR |

### Admin (Bearer token)

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/admin/dashboard` | Statistik dan tamu terbaru |
| GET | `/api/admin/events` | Daftar event untuk form |
| GET | `/api/admin/tamu` | Tabel tamu, search/filter/pagination |
| POST | `/api/admin/tamu` | Tambah tamu manual |
| GET | `/api/admin/tamu/{id}/qr` | Preview QR Code |
| POST | `/api/admin/tamu/{id}/send-email` | Kirim email simulasi via Java |

### Petugas (Bearer token)

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/petugas/checkin` | Validasi QR dan ubah status menjadi `hadir` |
| GET | `/api/petugas/stats` | Statistik check-in hari ini |

Contoh request checkout:

```json
{
  "event_id": 1,
  "name": "Nama Pengunjung",
  "email": "pengunjung@example.com",
  "phone": "081234567890"
}
```

Contoh request check-in:

```json
{
  "qr_token": "uuid-yang-ada-di-dalam-qr"
}
```

## 7. Alur QR, Pembayaran & Email

1. React mengirim data checkout ke Laravel.
2. Laravel membuat `tamu` dengan `qr_token` UUID dan `ticket_code` unik.
3. Laravel memanggil `POST http://127.0.0.1:8081/api/qr/generate`.
4. Java membuat PNG QR (ZXing), mengembalikan data URI base64.
5. Laravel menyimpan QR dan mengembalikannya ke React.
6. User membuka halaman tiket dan mengunggah bukti pembayaran **satu kali**. Status tetap **`pending`** — menunggu verifikasi petugas/admin, dan tombol berubah menjadi **“Sedang Diproses”**.
7. Petugas membuka **Verifikasi Pembayaran**, atau admin membuka **Transaksi**, lalu memilih **Lunas/Berhasil** setelah memeriksa bukti.
8. Jika bukti bukan pembayaran yang valid, petugas/admin memilih **Minta Upload Ulang**. Status menjadi **`failed`**, catatan alasan tampil di halaman tiket, dan tombol **Upload Ulang Bukti Pembayaran** muncul kembali.
9. Setelah upload ulang, status kembali **`pending`**, catatan lama dihapus, dan tiket menunggu verifikasi lagi.
10. Saat diverifikasi lunas, Laravel mengisi `paid_at`, memastikan QR tersedia, lalu mengirim email Gmail berisi PDF bukti transaksi + QR ke email pemesan. Email dikirim untuk tiket yang diverifikasi saja, bukan antrean lain.
11. Jika email gagal (mis. SMTP bermasalah), status tetap lunas dan QR tetap aktif. Admin dapat mengirim ulang lewat menu **Email Bukti**.
12. Petugas memindai QR. React mengirim token ke Laravel. Laravel mengunci baris tamu, memvalidasi status, lalu mengubahnya menjadi `hadir`.

Email pembayaran memakai **Gmail SMTP** dari Laravel (lihat `MAIL_*` di `.env`). Menu admin **Kirim Email** di data tamu tetap memakai simulasi Java yang menyimpan HTML di `java-service/emails/`.

### Jika Java Service sedang mati

Checkout tetap berhasil: tiket dibuat, tetapi QR ditunda dan `qr_available` bernilai `false`. QR akan dibuat otomatis saat tiket dibuka kembali atau pembayaran dikonfirmasi, setelah Java Service aktif. Laravel juga mengulang permintaan QR 3 kali (jeda 250 ms) khusus untuk kegagalan koneksi, sehingga gangguan sesaat tidak langsung menggagalkan transaksi.

Status layanan bisa dipantau lewat:

```powershell
curl.exe http://127.0.0.1:8000/api/health
```

Dashboard admin dan halaman petugas juga menampilkan badge **Layanan OK / QR OFF / DB OFF** di header.

## 8. Struktur Folder Saat Ini

```text
C:\xampp\htdocs\uprak-web\
├── backend-laravel\
│   ├── app\
│   │   ├── Http\Controllers\
│   │   ├── Http\Middleware\
│   │   ├── Http\Requests\
│   │   ├── Http\Resources\
│   │   ├── Models\
│   │   └── Services\
│   ├── database\
│   │   ├── event_management.sql
│   │   ├── migrations\
│   │   └── seeders\
│   └── routes\api.php
├── java-service\
│   ├── src\main\java\com\eventku\javaservice\
│   ├── emails\
│   ├── pom.xml
│   └── mvnw.cmd
└── frontend-react\   ← Bagian 2
```

## 9. Catatan Pengujian

Bagian backend sudah diuji untuk:

- Login admin dan petugas + Sanctum token
- Daftar event, filter, dan detail event
- Checkout tiket + generate QR lewat Java Service
- Ambil tiket publik
- Tambah tamu manual
- Preview QR
- Kirim email simulasi + simpan file HTML
- Check-in sukses
- Check-in duplikat → HTTP `409` dengan pesan **"Tamu sudah check-in."**
- CORS dari `http://localhost:5173`
