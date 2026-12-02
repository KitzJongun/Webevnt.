# Email Bukti Transaksi (PDF + QR Code)

Fitur ini mengirim **bukti transaksi tiket** dalam bentuk PDF (berisi data transaksi
dan QR Code check-in) ke email pemesan, untuk satu transaksi maupun ribuan transaksi
sekaligus. Pengiriman dilakukan lewat **antrean** (`email_queue`) supaya tidak
memblokir request web dan tetap aman terhadap batas harian Gmail.

## 1. File terkait

| File | Keterangan |
| --- | --- |
| `database/migrations/2026_11_26_100000_create_email_queue_table.php` | Membuat tabel `email_queue`. |
| `database/sql/email_queue.sql` | Versi SQL mentah (untuk import manual via phpMyAdmin). |
| `config/bukti_email.php` | Batch, jeda, retry, batas harian, token worker, folder PDF. |
| `app/Models/EmailQueue.php` | Model antrean. |
| `app/Services/BuktiEmailQueueService.php` | `antrikanEmail()`, `antrikanSemua()`, `kirimUlang()`, `prosesAntrean()` (worker). |
| `app/Services/BuktiPdfService.php` | Membuat PDF `bukti_{kode}.pdf` di `public/uploads/bukti/` (Dompdf). |
| `app/Mail/BuktiTransaksiMail.php` | Mailable + lampiran PDF. |
| `resources/views/pdf/bukti.blade.php` | Template PDF (data transaksi + QR). |
| `resources/views/emails/bukti.blade.php` | Template body email. |
| `app/Console/Commands/SendEmailQueue.php` | Perintah `php artisan emails:send-queue`. |
| `app/Http/Middleware/VerifyWorkerToken.php` | Middleware token `X-Worker-Token`. |
| `app/Http/Controllers/Worker/EmailQueueWorkerController.php` | Endpoint worker via URL. |
| `app/Http/Controllers/Admin/BuktiEmailController.php` | API admin: daftar antrean, kirim, kirim semua, kirim ulang. |
| `frontend-react/src/pages/admin/BuktiEmail.jsx` | Halaman admin `/admin/email-bukti`. |

## 2. Instalasi

Dompdf sudah ditambahkan ke `composer.json`. Bila memakai `vendor/` baru:

```bash
cd backend-laravel
php artisan migrate
# atau import database/sql/email_queue.sql lewat phpMyAdmin
```

Tidak perlu `php artisan queue:work` Laravel — antrean memakai tabel `email_queue`
milik fitur ini.

## 3. Konfigurasi `.env` (Gmail SMTP)

1. Aktifkan **Verifikasi 2 Langkah** di akun Google.
2. Buka <https://myaccount.google.com/apppasswords> → buat App Password (16 digit).
3. Isi `.env`:

```env
MAIL_MAILER=smtp
MAIL_SCHEME=null
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=alamatanda@gmail.com
MAIL_PASSWORD=abcdefghijklmnop
MAIL_FROM_ADDRESS="alamatanda@gmail.com"
MAIL_FROM_NAME="${APP_NAME}"

EMAIL_QUEUE_BATCH=20
EMAIL_QUEUE_DELAY_MS=500
EMAIL_QUEUE_MAX_ATTEMPTS=3
EMAIL_QUEUE_DAILY_LIMIT=500
EMAIL_QUEUE_WORKER_TOKEN=token-rahasia-panjang-bebas
```

Port 587 memakai STARTTLS otomatis (`MAIL_SCHEME=null`). Untuk port 465 gunakan
`MAIL_SCHEME=smtps`.

Kredensial **tidak** ditulis di `config/mail.php`; file itu hanya membaca `.env`
(sehingga aman di-commit, sedangkan `.env` sudah di-ignore git).

Setelah mengubah `.env`: `php artisan config:clear`.

## 4. Alur kerja

1. Admin menekan **Kirim Bukti** (satu transaksi) atau **Kirim Semua**.
2. Sistem menambah baris `pending` ke `email_queue` (tanpa membuat PDF dulu → cepat).
3. Worker mengambil maksimal `EMAIL_QUEUE_BATCH` email `pending`:
   - membuat PDF `public/uploads/bukti/bukti_{kode}.pdf` (QR diambil/dibuat lewat Java Service),
   - mengirim email + lampiran PDF ke satu penerima (bukan BCC),
   - jeda `EMAIL_QUEUE_DELAY_MS` antar email,
   - sukses → status `terkirim`, `sent_at` diisi, `tamu.email_sent_at` diperbarui,
   - gagal → `attempts` bertambah, tetap `pending`; setelah `EMAIL_QUEUE_MAX_ATTEMPTS`
     percobaan → `gagal` (bisa dikirim ulang dari UI).
4. Bila email `terkirim` hari ini sudah mencapai `EMAIL_QUEUE_DAILY_LIMIT`, worker
   berhenti dan melanjutkan otomatis besok.

## 5. Menjalankan worker

**CLI (manual / cron):**

```bash
cd backend-laravel
php artisan emails:send-queue            # maksimal EMAIL_QUEUE_BATCH
php artisan emails:send-queue --limit=5  # batasi 5 email
```

**Windows Task Scheduler** (setiap 5 menit):

- Program: `C:\xampp\php\php.exe`
- Arguments: `artisan emails:send-queue`
- Start in: `C:\xampp\htdocs\uprak-web\backend-laravel`

**Cron Linux/macOS:**

```cron
*/5 * * * * cd /path/backend-laravel && php artisan emails:send-queue >> /dev/null 2>&1
```

**Lewat URL** (token wajib, cocok untuk cron hosting/cPanel):

```bash
curl -X POST -H "X-Worker-Token: token-rahasia-panjang-bebas" \
  http://127.0.0.1:8000/api/worker/email-queue
# opsional: ?token=... atau body {"batch": 20}
```

Bila `EMAIL_QUEUE_WORKER_TOKEN` kosong, endpoint menolak (503) dan CLI tetap jalan.

## 6. Halaman admin

`/admin/email-bukti` (khusus role admin) menampilkan ringkasan status, tabel antrean
(penerima, kode transaksi, status, jumlah percobaan, pesan error, tautan PDF),
tombol **Kirim Semua** dan **Kirim Ulang** per baris.

Tombol **Kirim Bukti** juga tersedia di setiap baris halaman `/admin/transaksi`.

## 7. Uji kirim satu email dulu

1. Set `MAIL_MAILER=log` sementara (email ditulis ke `storage/logs/laravel.log`,
   tidak benar-benar terkirim).
2. Buka `/admin/transaksi`, tekan **Kirim Bukti** pada satu transaksi.
3. Jalankan worker:

```bash
php artisan emails:send-queue --limit=1
```

4. Periksa:
   - output `Terkirim : 1`,
   - baris `email_queue` berstatus `terkirim`,
   - file `public/uploads/bukti/bukti_{kode}.pdf` bisa dibuka dan QR terlihat,
   - `storage/logs/laravel.log` memuat email + lampiran PDF.
5. Ubah kembali `MAIL_MAILER=smtp`, `php artisan config:clear`, lalu ulangi dengan
   email sendiri. Cek folder Spam bila belum masuk.

## 8. Ganti provider email

Cukup ubah `.env` (tanpa mengubah kode):

| Provider | Host | Port | Catatan |
| --- | --- | --- | --- |
| Brevo | `smtp-relay.brevo.com` | 587 | User = email login, password = SMTP key |
| SendGrid | `smtp.sendgrid.net` | 587 | User = `apikey`, password = API key |
| Mailgun | `smtp.mailgun.org` | 587 | User/password dari dashboard domain |
| Amazon SES | `email-smtp.<region>.amazonaws.com` | 587 | SMTP credentials IAM |

Sesuaikan juga `MAIL_FROM_ADDRESS` dengan domain yang sudah diverifikasi provider.

## 9. Troubleshooting

- **"Gagal membuat PDF ... GD"** — ekstensi PHP `gd` belum aktif. Aktifkan
  `extension=gd` di `php.ini` lalu restart web server.
- **PDF tidak ada QR** — Java Service belum jalan. Jalankan
  `java-service\mvnw.cmd spring-boot:run` (port 8081).
- **`Connection could not be established`** — cek `MAIL_HOST`/`MAIL_PORT`, pastikan
  App Password (bukan password akun), dan koneksi internet.
- **Semua email `gagal`** — lihat kolom error di UI atau `storage/logs/laravel.log`;
  perbaiki lalu tekan **Kirim Ulang**.
- **Email tidak terkirim terus** — pastikan worker benar-benar dijalankan (Task
  Scheduler/cron/URL), bukan hanya menekan Kirim di UI.
