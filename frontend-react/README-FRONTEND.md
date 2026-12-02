# Frontend Texora — Catatan Integrasi

## Menjalankan
```
cd frontend-react
npm install
copy .env.example .env
npm run dev
```
Backend Laravel harus berjalan di http://127.0.0.1:8000 (lihat README root).

## Endpoint yang dipakai
- Publik: GET /api/events (search, category, sort, per_page, page), GET /api/events/{slug}, GET /api/categories, POST /api/checkout (event_id, name, email, phone), GET /api/tickets/{qr_token}
- Admin: GET /api/admin/dashboard, GET /api/admin/events, GET /api/admin/tamu (search, status, event_id, per_page, page), POST /api/admin/tamu, GET /api/admin/tamu/{id}/qr, POST /api/admin/tamu/{id}/send-email
- Petugas: POST /api/petugas/checkin (qr_token), GET /api/petugas/stats
- Auth: POST /api/auth/login ({email,password}), GET /api/auth/me

## Bentuk respons
Semua pembacaan memakai `res.data.data ?? res.data`. Login mengembalikan `data.token` dan `data.user`. Dashboard mengembalikan `data.stats` dan `data.recent_guests`. Checkout mengembalikan `data.qr_content` (token untuk URL karcis).