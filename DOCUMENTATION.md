# Dokumentasi Sistem Event Management (Eventku)

## ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    USERS ||--o{ TAMU : "checked_in_by"
    EVENTS ||--o{ TAMU : "has"

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        string role
        timestamp created_at
        timestamp updated_at
    }

    EVENTS {
        bigint id PK
        string title
        string slug UK
        text description
        string category
        string location
        string organizer
        datetime event_date
        decimal price
        int quota
        string image_url
        boolean is_featured
        timestamp created_at
        timestamp updated_at
    }

    TAMU {
        bigint id PK
        bigint event_id FK
        string ticket_code UK
        string name
        string email
        string phone
        char qr_token UK
        longtext qr_image
        string status
        timestamp checked_in_at
        bigint checked_in_by FK
        timestamp email_sent_at
        timestamp created_at
        timestamp updated_at
    }
```

## Flowchart Alur Sistem

```mermaid
flowchart TD
    A[Pengunjung buka Home] --> B[Lihat daftar event]
    B --> C[Klik Beli Tiket]
    C --> D[Isi form checkout]
    D --> E[React kirim data ke Laravel API]
    E --> F[Laravel buat tamu + qr_token]
    F --> G[Laravel panggil Java Service generate QR]
    G --> H[React tampilkan TiketSukses dengan QR]

    I[Admin login] --> J[Dashboard & Tabel Tamu]
    J --> K[Tambah tamu manual]
    J --> L[Klik Kirim Email]
    L --> M[Laravel panggil Java Service kirim email simulasi]

    N[Petugas login] --> O[Scanner kamera]
    O --> P[Scan QR]
    P --> Q[React kirim token ke Laravel]
    Q --> R{Valid?}
    R -- Ya --> S[Update status hadir + layar hijau]
    R -- Sudah check-in --> T[Error Tamu sudah check-in + layar merah]
    R -- Tidak valid --> U[Error + layar merah]
```

## Alur Pembayaran (Midtrans Snap)

1. User checkout tiket → Laravel membuat `tamu` (status pembayaran `pending`) dan menyimpan QR.
2. Jika Midtrans dikonfigurasi, Laravel membuat transaksi Snap (`payment_order_id`, `snap_token`, `snap_redirect_url`) dan mengembalikannya ke frontend.
3. Frontend membuka Snap (popup/redirect) untuk pembayaran.
4. Midtrans mengirim webhook ke `POST /api/payments/midtrans/notification`.
5. Laravel memverifikasi `signature_key` (SHA512) dan memetakan status (`settlement`/`capture` → `paid`).
6. Jika `paid`, Laravel menandai `paid_at`, memastikan QR tersedia, dan mengantrekan email bukti transaksi.
7. Frontend juga dapat memanggil `POST /api/tickets/{qrToken}/sync-payment` untuk sinkronisasi ulang (idempoten).

Status pembayaran tidak boleh dipercaya dari frontend saja; sumber kebenaran adalah webhook/API resmi Midtrans.