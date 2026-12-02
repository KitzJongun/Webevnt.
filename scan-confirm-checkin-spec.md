# Spec: Alur Scan → Pratinjau Tamu → Tandai Hadir

**Short name:** `scan-confirm-checkin`
**Tanggal:** 28 November 2026
**Status:** Spesifikasi (belum ada perubahan kode)

---

## 1. Ringkasan

Saat ini petugas memindai QR dan status tamu **langsung** berubah menjadi `hadir` tanpa kesempatan memeriksa data lebih dulu. Perubahan yang diminta:

1. Scan QR **hanya mencari dan menampilkan** data tamu (tidak mengubah status).
2. Petugas menekan tombol **"Tandai Hadir"** untuk benar-benar mengubah status menjadi `hadir`.
3. Tamu yang sudah ditandai hadir muncul di halaman **Daftar Tamu** (`/petugas/tamu`) yang sudah ada.
4. Jika QR milik tamu yang sudah pernah check-in, tampilkan kartu peringatan berisi waktu & petugas check-in, plus opsi **Batalkan Hadir**.
5. Tiket yang **belum lunas tidak boleh** ditandai hadir.
6. Semua input (kamera, scan dari foto, input manual) memakai alur pratinjau + konfirmasi yang sama.

## 2. Kondisi saat ini (hasil pembacaan kode)

| Bagian | Lokasi | Perilaku sekarang |
|---|---|---|
| Route petugas | `backend-laravel/routes/api.php` (grup `petugas`) | `POST /petugas/checkin`, `GET /petugas/stats`, `GET /petugas/tamu`, `PATCH /petugas/tamu/{tamu}/status`, dll. |
| Check-in | `app/Http/Controllers/Petugas/CheckinController.php` `store()` | Normalisasi isi QR (URL `/ticket/{token}` / URL apa pun → basename, atau token/kode tiket mentah), cari `Tamu` dengan `lockForUpdate()`, langsung set `status = hadir`, `checked_in_at = now()`, `checked_in_by = user->id`. Sudah hadir → `409 ALREADY_CHECKED_IN`. Tidak ada pengecekan `payment_status`/event. |
| Status manual | `Petugas/TamuController.php` `updateStatus()` | `PATCH /petugas/tamu/{tamu}/status` dengan `status` ∈ `belum_hadir,hadir`; saat `belum_hadir` mengosongkan `checked_in_at` & `checked_in_by`. |
| Resource tamu | `app/Http/Resources/TamuResource.php` | Mengirim `status`, `status_label`, `payment_status` (fallback `paid` bila null), `checked_in_at`, `checked_in_at_label`, `event` (bila di-load). **Belum** ada nama petugas check-in. |
| UI scanner | `frontend-react/src/pages/petugas/Scanner.jsx` | Kamera `@yudiel/react-qr-scanner`, tombol "Scan dari Foto" (POST `/qr/decode`), input manual. Semua memanggil `handleToken()` → `POST /petugas/checkin`. Hasil langsung hijau/merah. Cooldown scan 1,5 detik. |
| UI daftar tamu | `frontend-react/src/pages/petugas/Tamu.jsx` | Tabel + filter status/event + pencarian; tombol "Tandai Hadir"/"Batalkan Hadir" memanggil `PATCH /petugas/tamu/{id}/status` tanpa dialog konfirmasi. Filter status belum dibaca dari URL. |
| Navigasi | `components/StaffLayout.jsx` | Menu: Scanner, Daftar Tamu, Verifikasi Bayar. |
| Audit | `app/Models/AuditLog.php` | `AuditLog::record($user, $action, $subject, $meta)`; dipakai di controller admin. |

Implikasi: koleksi QR dan tombol "Tandai Hadir" di daftar tamu **sudah ada**, jadi perubahan berfokus pada pemisahan *lookup* vs *commit*, penambahan gerbang pembayaran, tampilan pratinjau, dan audit.

## 3. Keputusan desain (dikonfirmasi lewat wawancara)

| # | Topik | Keputusan |
|---|---|---|
| 1 | Perilaku setelah scan | Tampilkan data tamu + tombol **"Tandai Hadir"**. Scan tidak mengubah status. |
| 2 | Arti "masuk daftar tamu" | Halaman `/petugas/tamu` yang sudah ada (filter status Hadir). |
| 3 | QR tamu yang sudah hadir | Kartu peringatan (bukan layar merah) + waktu & petugas check-in + opsi **Batalkan Hadir**. |
| 4 | Bentuk API | Pisah: `POST /petugas/checkin/lookup` (read-only) + `POST /petugas/checkin` (commit). Body JSON. |
| 5 | Status pembayaran | **Blokir** tiket yang belum lunas; tombol dinonaktifkan dengan alasan jelas, dan backend menolak juga. |
| 6 | Batasan event | **Tidak dibatasi** dan tanpa peringatan (petugas boleh scan event mana pun). |
| 7 | Efek pembatalan | **Reset penuh**: `checked_in_at` & `checked_in_by` dikosongkan, status kembali `belum_hadir` (seperti perilaku sekarang). |
| 8 | Setelah konfirmasi berhasil | Kartu hasil **tetap tampil** sampai scan berikutnya / ditutup petugas. |
| 9 | Kamera saat pratinjau | **Dijeda** selama kartu pratinjau/peringatan tampil; aktif lagi setelah dikonfirmasi, dibatalkan, atau ditutup. |
| 10 | Input manual & scan foto | **Alur sama** (pratinjau + konfirmasi) seperti kamera. |
| 11 | Akses ke daftar | Tombol **"Lihat Daftar Tamu"** di kartu pratinjau → `/petugas/tamu?status=hadir`. |
| 12 | Isi kartu pratinjau | Nama, kode tiket, tipe tiket, event, status pembayaran. (Email/HP, quantity, dan info check-in **tidak** ditampilkan — kecuali waktu & petugas pada state "sudah hadir".) |
| 13 | `quantity` > 1 | **Diabaikan**; satu QR = satu kehadiran (tidak ada input jumlah). |
| 14 | Audit | Catat **hanya** perubahan status (konfirmasi hadir & pembatalan), bukan lookup/gagal. |
| 15 | Pengujian | **Feature test backend saja**; verifikasi UI manual. |
| 16 | Tanggal event | **Tidak diperiksa** sama sekali (boleh check-in kapan pun). |
| 17 | Undo | Tersedia di kartu scanner **dan** tabel daftar tamu, keduanya dengan dialog konfirmasi "Yakin batalkan kehadiran tamu ini?". |
| 18 | Beep | **Dipertahankan** sebagai umpan balik lokal di halaman Scanner (Web Audio API, tanpa aset), bukan notifikasi. Ada tombol mute. |

## 4. Alur baru

```mermaid
sequenceDiagram
    actor P as Petugas
    participant S as Scanner (React)
    participant A as API Laravel
    participant D as MySQL

    P->>S: Scan QR / foto / input manual
    S->>S: Jeda kamera, state "memeriksa"
    S->>A: POST /petugas/checkin/lookup { qr_token: <isi mentah> }
    A->>D: Normalisasi token → cari tamu (read-only)
    alt tidak ditemukan
        A-->>S: 404 TICKET_NOT_FOUND
        S-->>P: Kartu merah "QR tidak valid"
    else sudah hadir
        A-->>S: 200, already_checked_in=true, checked_in_at + petugas
        S-->>P: Kartu kuning + Batalkan Hadir
    else belum hadir & belum lunas
        A-->>S: 200, can_checkin=false, block_reason=PAYMENT_NOT_PAID
        S-->>P: Kartu kuning, tombol Tandai Hadir disabled
    else belum hadir & lunas
        A-->>S: 200, can_checkin=true
        S-->>P: Kartu pratinjau + tombol Tandai Hadir
    end
    P->>S: Tekan "Tandai Hadir"
    S->>A: POST /petugas/checkin { qr_token }
    A->>D: lockForUpdate + validasi ulang + update status hadir
    A-->>S: 200 CHECKIN_SUCCESS
    S-->>P: Kartu hijau, kamera aktif lagi, statistik diperbarui
```

## 5. Perubahan backend

### 5.1 Endpoint baru: `POST /api/petugas/checkin/lookup`

- Middleware: `auth:sanctum`, `role:petugas` (sama seperti `checkin`).
- Body: `{ "qr_token": "<isi QR mentah / URL tiket / kode tiket>" }` — validasi `required|string|max:255` (pakai `CheckinRequest` atau FormRequest baru `CheckinLookupRequest`).
- **Read-only**: tidak menulis apa pun, tidak memakai `lockForUpdate()`, tidak mencatat audit.
- Normalisasi token **identik** dengan `store()` saat ini (regex `/ticket/{token}`, URL → basename, fallback mentah). Sebaiknya ekstrak helper privat `resolveTamu(string $input): ?Tamu` agar lookup & commit tidak berbeda perilaku.
- Pencarian: `qr_token` atau `ticket_code`, sama dengan sekarang; eager load `event` dan `checkedInBy`.

Respons sukses `200`:

```json
{
  "success": true,
  "code": "TICKET_FOUND",
  "message": "Data tamu ditemukan.",
  "data": {
    "...": "field TamuResource",
    "event_name": "Nama Event",
    "already_checked_in": false,
    "can_checkin": true,
    "block_reason": null,
    "checked_in_by_name": null
  }
}
```

Aturan turunan:

| Kondisi | `already_checked_in` | `can_checkin` | `block_reason` |
|---|---|---|---|
| `status !== hadir` dan `payment_status === paid` (atau `null`) | `false` | `true` | `null` |
| `status !== hadir` dan `payment_status` ∈ `pending,failed,refunded` | `false` | `false` | `"PAYMENT_NOT_PAID"` |
| `status === hadir` (apa pun status bayarnya) | `true` | `false` | `"ALREADY_CHECKED_IN"` |

Catatan: `payment_status` null dianggap **lunas**, konsisten dengan fallback `TamuResource` saat ini (`?? 'paid'`).

Respons gagal: `404` `{ success: false, code: "TICKET_NOT_FOUND", message: "QR Code / kode tiket tidak valid. Tiket tidak ditemukan." }` (pesan sama seperti sekarang).

### 5.2 Perubahan `POST /api/petugas/checkin` (commit)

Pertahankan route, request, dan bentuk respons sukses yang sudah ada agar kompatibel. Tambahkan validasi di dalam transaksi:

1. Cari tamu dengan `lockForUpdate()` (tetap).
2. Tidak ditemukan → `404 TICKET_NOT_FOUND`.
3. `status === hadir` → `409 ALREADY_CHECKED_IN` (tetap, termasuk `data` nama/kode/event/waktu). Ini menangani race dua petugas.
4. `payment_status` bukan `paid` (dan bukan `null`) → **`422`** `{ success: false, code: "PAYMENT_NOT_PAID", message: "Tiket belum lunas. Selesaikan pembayaran sebelum check-in." }`.
5. Set `status`, `checked_in_at`, `checked_in_by` (tetap).
6. Tulis audit `tamu.checkin` (lihat 5.4).
7. Respons `200 CHECKIN_SUCCESS` dengan `TamuResource` + `event_name` (tetap).

### 5.3 Audit pada pembatalan

`PATCH /api/petugas/tamu/{tamu}/status` (`Petugas\TamuController::updateStatus`):

- Saat `status === belum_hadir`: reset penuh (tetap), lalu tulis audit `tamu.checkin_reverted` dengan meta `previous_checked_in_at` dan `previous_checked_in_by`.
- Saat `status === hadir` lewat jalur ini (tombol "Tandai Hadir" di tabel): tulis audit `tamu.checkin` juga, agar konsisten.
- Tetap tidak menulis audit bila status tidak berubah? (boleh: hanya tulis bila nilai berubah).

### 5.4 Skema audit

Gunakan `AuditLog::record($request->user(), $action, $tamu, $meta)` seperti controller admin:

| Action | Subject | Meta |
|---|---|---|
| `tamu.checkin` | `Tamu` | `name`, `ticket_code`, `event_id`, `checked_in_at` |
| `tamu.checkin_reverted` | `Tamu` | `name`, `ticket_code`, `event_id`, `previous_checked_in_at`, `previous_checked_in_by` |

### 5.5 `TamuResource`

Tambahkan:

- `checked_in_by_name` → `$this->whenLoaded('checkedInBy', fn () => $this->checkedInBy?->name)` (atau `optional($this->checkedInBy)->name`).

Tidak menambah field lain. Jangan mengubah `payment_status` fallback.

### 5.6 Route

```php
Route::post('/checkin/lookup', [CheckinController::class, 'lookup']);
```

Didaftarkan **sebelum** `Route::post('/checkin', ...)` di dalam grup `petugas` (urutan tidak wajib, tapi lebih mudah dibaca). Tidak perlu throttle tambahan; bila diinginkan gunakan `throttle:60,1` (opsional, bukan keharusan).

## 6. Perubahan frontend

### 6.1 `pages/petugas/Scanner.jsx`

Tambahkan state machine eksplisit:

```
idle → looking_up → preview | blocked | already | not_found → confirming → confirmed
```

- `handleToken(raw)` sekarang memanggil `POST /petugas/checkin/lookup` (bukan `checkin`), lalu menyimpan `mode` hasil:
  - `preview` → kartu normal + tombol **"Tandai Hadir"** dan **"Tutup"**.
  - `blocked` → kartu kuning, alasan "Belum lunas — status pembayaran: Menunggu Pembayaran/Gagal/Refund", tombol Tandai Hadir **disabled**.
  - `already` → kartu kuning/amber "Tamu sudah check-in", tampilkan `checked_in_at_label` dan `checked_in_by_name`, tombol **"Batalkan Hadir"** + **"Tutup"**.
  - `not_found` → kartu merah berisi pesan dari backend.
- **Jeda kamera**: saat mode ≠ `idle` dan ≠ `confirmed`, set `cameraOn` efektif `false` (jangan mengubah preferensi pengguna; simpan flag `paused` terpisah agar tombol "Buka/Tutup Kamera" tetap konsisten). `QrScanner` di-unmount selama pratinjau.
- **Konfirmasi**: tombol "Tandai Hadir" memanggil `POST /petugas/checkin` dengan `qr_token` asli yang sama (simpan `rawToken` di state), menampilkan spinner, lalu:
  - sukses → mode `confirmed` (kartu hijau, pesan dari backend), `loadStats()`, kamera aktif lagi.
  - `409 ALREADY_CHECKED_IN` → pindah ke mode `already` memakai `data` dari respons (waktu & petugas), karena bisa terjadi race.
  - `422 PAYMENT_NOT_PAID` → mode `blocked`.
  - `404` → mode `not_found`.
- **Setelah konfirmasi**: kartu tetap tampil sampai scan berikutnya atau tombol Tutup. Abaikan pemindaian ulang token yang sama selama kartu `confirmed` masih terbuka (bandingkan `rawToken`) supaya tidak langsung memunculkan kartu "sudah check-in"; token berbeda langsung menggantikan kartu. Debounce 1,5 detik yang ada dipertahankan.
- **Batalkan Hadir** di kartu `already`: buka dialog konfirmasi (bisa `window.confirm` atau modal ringan konsisten dengan gaya halaman), lalu `PATCH /petugas/tamu/{id}/status { status: "belum_hadir" }`, lalu kembali ke mode `preview` (data diambil ulang lewat lookup agar `already_checked_in`/`can_checkin` akurat) dan `loadStats()`.
- **Tombol "Lihat Daftar Tamu"** pada kartu `preview`/`confirmed`/`already`: `<Link to="/petugas/tamu?status=hadir">` (pakai `react-router-dom`).
- **Validasi status bayar** hanya mengandalkan field `can_checkin`/`block_reason` dari backend; jangan menduplikasi logika di klien sebagai sumber kebenaran.
- Input manual dan `scanImage()` **wajib** melalui `handleToken()` yang sama (otomatis sudah sama bila tidak dipisah).
- Teks UI dalam bahasa Indonesia, mengikuti gaya yang ada ("Memproses scan…", "HIJAU — Berhasil", dst.). Kartu `preview` sebaiknya netral (bukan hijau) karena belum check-in; hijau hanya untuk `confirmed`.

### 6.2 `pages/petugas/Tamu.jsx`

- Baca `status` awal dari query string (`useSearchParams`) sehingga `/petugas/tamu?status=hadir` langsung memfilter; nilai divalidasi ke `belum_hadir|hadir`, jika tidak valid abaikan.
- Tombol "Batalkan Hadir" menampilkan dialog konfirmasi sebelum memanggil `PATCH` (tombol "Tandai Hadir" tetap langsung, atau boleh tanpa dialog — keputusan: tanpa dialog).
- Setelah pembatalan/penandaan berhasil, baris diperbarui seperti sekarang.

### 6.3 Beep di scanner (umpan balik lokal)

Beep **bukan** notifikasi dan tidak dikirim ke perangkat lain. Fungsinya memberi umpan balik instan di perangkat petugas yang sedang memindai, karena petugas sering tidak melihat layar saat memegang HP.

- Implementasi: Web Audio API (`OscillatorNode`), **tanpa file aset**, di `frontend-react/src/utils/beep.js` dengan fungsi `playBeep(type)`.
- Nada:
  - `success` (konfirmasi hadir berhasil) → satu nada tinggi pendek (~880 Hz, 120 ms).
  - `error` (QR tidak dikenal / belum lunas / 409 / gagal jaringan) → dua nada rendah (~330 Hz, masing-masing 100 ms).
  - `preview` (lookup menemukan tamu dan kartu pratinjau muncul) → opsional, satu nada sedang (~660 Hz, 80 ms).
- `AudioContext` dibuat *lazy* dan di-*unlock* pada interaksi pertama pengguna (`pointerdown` sekali), karena browser memblokir audio sebelum ada gesture. Bila belum di-unlock, beep dilewati tanpa error.
- Tombol **mute/unmute** kecil di dekat kontrol kamera; preferensi disimpan di `localStorage` (`petugas.beepMuted`) agar tidak berubah tiap refresh. Default: aktif.
- Beep hanya dipicu oleh hasil scan/konfirmasi di halaman Scanner, **bukan** oleh perubahan data dari petugas lain (tidak ada listener realtime).
- Tetap berbunyi meskipun kartu hasil ditutup cepat, dan tidak menumpuk: jika beep sebelumnya belum selesai, hentikan lalu mainkan yang baru.

### 6.4 Tidak berubah

`StaffLayout.jsx`, route `/petugas/tamu`, endpoint `GET /petugas/tamu`, `GET /petugas/stats`, alur `POST /qr/decode`.

## 7. Edge case & aturan perilaku

| Kasus | Perilaku |
|---|---|
| QR tidak dikenal / rusak | `404 TICKET_NOT_FOUND`; kartu merah; kamera tetap dijeda sampai petugas menutup kartu. |
| QR berisi URL tiket | Dinormalisasi sama seperti sekarang; jangan mengubah regex. |
| Tamu sudah hadir | Kartu amber + waktu & petugas + Batalkan Hadir. |
| Dua petugas scan QR sama bersamaan | Lookup keduanya `can_checkin=true`; commit pertama sukses, commit kedua `409 ALREADY_CHECKED_IN` → UI pindah ke kartu `already` dengan data dari respons. |
| Tiket belum lunas | `can_checkin=false`, `block_reason=PAYMENT_NOT_PAID`; tombol disabled; commit langsung ditolak `422`. |
| `payment_status` null | Dianggap lunas (boleh check-in). |
| Pembayaran berubah setelah lookup | Commit memvalidasi ulang di server; UI mengikuti error yang dikembalikan. |
| `quantity > 1` | Diabaikan; satu QR = satu kehadiran. |
| Event bukan hari ini / bukan event tugas | Tidak dicek, tidak diperingatkan. |
| Petugas menutup kartu pratinjau | Kamera aktif kembali; tidak ada perubahan data. |
| Sesi kedaluwarsa (401) | Pesan "Sesi petugas habis. Silakan login ulang." (tetap). |
| Pembatalan oleh petugas event lain | Ditolak `403` oleh `updateStatus` yang sudah ada (tetap). |
| Lookup untuk tamu event lain | Diizinkan (tanpa batasan event). |

### 7.1 Perilaku scan ulang (re-scan)

Status `hadir`, `checked_in_at`, dan `checked_in_by` **tidak boleh berubah** karena scan ulang; hanya tampilan yang berubah.

| Waktu scan ulang | Perilaku |
|---|---|
| Kartu pratinjau masih terbuka (sebelum Tandai Hadir) | Kamera dijeda sehingga tidak ada scan kedua. Bila lewat input manual / scan foto, lookup mengembalikan data sama dengan `can_checkin=true`; status tetap `belum_hadir`. |
| Tepat setelah konfirmasi, kartu `confirmed` masih terbuka | Token yang sama **diabaikan** (bandingkan `rawToken`), sehingga tidak langsung memunculkan kartu "sudah check-in". Token berbeda langsung menggantikan kartu. |
| Setelah kartu ditutup / beberapa saat kemudian | `200` dengan `already_checked_in=true`, `can_checkin=false`, `block_reason=ALREADY_CHECKED_IN` → kartu amber berisi waktu check-in, nama petugas, dan tombol **Batalkan Hadir**. Tidak ada perubahan data. |
| Dua perangkat scan hampir bersamaan | Commit pertama sukses (`200`); commit kedua `409 ALREADY_CHECKED_IN` dan UI berpindah ke kartu amber memakai `data` dari respons. |
| Setelah kehadiran dibatalkan (`belum_hadir`) | Scan ulang menampilkan kartu pratinjau normal dan tamu bisa ditandai hadir lagi. |
| Yang dipindai adalah QRIS / QR pembayaran Midtrans | Tidak cocok dengan `qr_token` maupun `ticket_code` mana pun → `404 TICKET_NOT_FOUND`, kartu merah "QR Code / kode tiket tidak valid". Scanner petugas **tidak** membaca QRIS; QRIS hanya dipakai di alur pembayaran. |

## 8. Acceptance criteria

1. Memindai QR tamu lunas **tidak** mengubah `status`; hanya menampilkan kartu data (nama, kode tiket, tipe tiket, event, status bayar).
2. Menekan "Tandai Hadir" mengubah `status` menjadi `hadir`, mengisi `checked_in_at`/`checked_in_by`, dan tamu muncul di `/petugas/tamu` dengan filter Hadir.
3. QR tamu yang belum lunas menampilkan alasan dan tidak bisa ditandai hadir, baik di UI maupun lewat API langsung.
4. QR tamu yang sudah hadir menampilkan waktu & nama petugas check-in serta tombol Batalkan Hadir dengan dialog konfirmasi.
5. Pembatalan mengosongkan `checked_in_at` & `checked_in_by` dan tamu hilang dari daftar hadir.
6. Kamera berhenti memindai selama kartu pratinjau/peringatan terbuka.
7. Input manual dan scan dari foto mengikuti alur pratinjau yang sama.
8. Perubahan status tercatat di `audit_logs` dengan aksi `tamu.checkin` / `tamu.checkin_reverted`.
9. `GET /petugas/stats` diperbarui setelah konfirmasi/pembatalan (UI memanggil ulang).
10. Respons sukses `POST /petugas/checkin` tetap kompatibel dengan pemanggil lama.
11. Scan ulang QR tiket yang sudah hadir tidak mengubah data apa pun dan menampilkan kartu "sudah check-in" beserta opsi pembatalan.
12. Memindai QRIS/QR pembayaran menghasilkan `404 TICKET_NOT_FOUND`, bukan check-in.
13. Scanner berbunyi saat konfirmasi berhasil dan saat terjadi kesalahan, serta bisa dimatikan lewat tombol mute yang bertahan setelah refresh.

## 9. Rencana pengujian (backend, Feature test)

File baru: `backend-laravel/tests/Feature/PetugasCheckinTest.php` (gaya mengikuti feature test yang ada, gunakan `RefreshDatabase`, factory/seeder sesuai pola proyek).

| Tes | Ekspektasi |
|---|---|
| Lookup token valid, lunas, belum hadir | 200, `can_checkin=true`, `already_checked_in=false`, status di DB tetap `belum_hadir` |
| Lookup kode tiket (bukan qr_token) | 200 dan tamu yang sama ditemukan |
| Lookup URL tiket | 200 (normalisasi berjalan) |
| Lookup token tidak dikenal | 404 `TICKET_NOT_FOUND` |
| Lookup tamu sudah hadir | 200, `already_checked_in=true`, `can_checkin=false`, `checked_in_by_name` terisi |
| Lookup tamu `payment_status=pending` | 200, `can_checkin=false`, `block_reason=PAYMENT_NOT_PAID` |
| Lookup tanpa `qr_token` | 422 validasi |
| Lookup oleh admin / tanpa token | 403 / 401 |
| Commit tamu lunas | 200, DB `hadir`, `checked_in_by` = petugas, audit `tamu.checkin` ada |
| Commit tamu belum lunas | 422 `PAYMENT_NOT_PAID`, status tetap `belum_hadir`, tidak ada audit |
| Commit tamu sudah hadir | 409 `ALREADY_CHECKED_IN` |
| Commit token tidak dikenal | 404 |
| Commit dengan `payment_status` null | 200 (dianggap lunas) |
| Pembatalan via `PATCH .../status` | 200, `checked_in_at`/`checked_in_by` null, audit `tamu.checkin_reverted` |

Jalankan: `cd backend-laravel && php artisan test --filter=PetugasCheckinTest` (sesuaikan dengan perintah/konfigurasi DB tes proyek).

## 10. File yang akan disentuh (perkiraan)

**Backend**
- `backend-laravel/routes/api.php` — route lookup.
- `backend-laravel/app/Http/Controllers/Petugas/CheckinController.php` — `lookup()`, helper normalisasi, gerbang pembayaran, audit.
- `backend-laravel/app/Http/Controllers/Petugas/TamuController.php` — audit konfirmasi/pembatalan.
- `backend-laravel/app/Http/Resources/TamuResource.php` — `checked_in_by_name`.
- `backend-laravel/app/Http/Requests/CheckinLookupRequest.php` — baru (opsional jika memakai `CheckinRequest`).
- `backend-laravel/tests/Feature/PetugasCheckinTest.php` — baru.

**Frontend**
- `frontend-react/src/pages/petugas/Scanner.jsx` — state machine, kartu, jeda kamera, dialog undo.
- `frontend-react/src/pages/petugas/Tamu.jsx` — filter dari query param + dialog undo.
- `frontend-react/src/utils/beep.js` — baru, beep Web Audio API + unlock audio + preferensi mute.

**Dokumentasi**
- `DOCUMENTATION.md` dan tabel API di `README.md` — tambahkan endpoint lookup & alur baru.

## 11. Di luar lingkup

- Perubahan pada alur checkout, pembayaran Midtrans, atau generate QR.
- Check-in per orang untuk `quantity > 1`.
- Pembatasan event / validasi tanggal event.
- Perubahan pada halaman admin.
- Notifikasi/email setelah check-in (termasuk notifikasi ke HP petugas: Web Push, WhatsApp, SMS, atau Reverb).
- Rate limiting khusus selain yang sudah ada.

## 12. Asumsi & risiko

- `POST /petugas/checkin` dipertahankan sebagai endpoint commit agar tidak mematahkan integrasi lain; UI baru memakai lookup lebih dulu.
- Nama petugas check-in memerlukan eager load `checkedInBy`; pastikan tidak menimbulkan N+1 di daftar tamu (hanya di-load pada lookup/commit).
- Bila `audit_logs` gagal ditulis, jangan sampai membatalkan check-in: bungkus dalam `try/catch` + `report()` seperti pola email queue di `updatePayment()`.
- Data lama dengan `payment_status` null akan tetap bisa check-in; ini disengaja agar tiket lama tidak terkunci.
- Beep bergantung pada kebijakan autoplay browser; bila audio belum di-unlock, scanner tetap berfungsi tanpa suara (tidak ada error ke pengguna).
