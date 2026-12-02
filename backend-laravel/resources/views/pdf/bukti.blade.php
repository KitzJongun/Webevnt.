<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Bukti Transaksi {{ $tamu->ticket_code }}</title>
    <style>
        * { font-family: "DejaVu Sans", sans-serif; }
        body { color: #1f2937; font-size: 11px; margin: 0; padding: 0; }
        .header { border-bottom: 3px double #111827; padding-bottom: 10px; margin-bottom: 16px; }
        .brand { font-size: 20px; font-weight: bold; letter-spacing: 2px; }
        .brand-sub { font-size: 9px; color: #6b7280; letter-spacing: 1px; }
        .doc-title { font-size: 15px; font-weight: bold; margin-top: 4px; }
        .muted { color: #6b7280; }
        table.data { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        table.data td { padding: 6px 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
        table.data td.label { width: 38%; color: #6b7280; }
        .section-title { font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 6px 0; }
        .total-row td { font-weight: bold; border-top: 2px solid #111827; border-bottom: none; }
        .qr-box { border: 1px solid #d1d5db; padding: 10px; text-align: center; margin-top: 6px; }
        .qr-box img { width: 160px; height: 160px; }
        .qr-code { font-family: "DejaVu Sans Mono", monospace; font-size: 13px; font-weight: bold; letter-spacing: 1px; margin-top: 6px; }
        .note { font-size: 9px; color: #6b7280; margin-top: 4px; }
        .footer { margin-top: 18px; border-top: 1px solid #e5e7eb; padding-top: 8px; font-size: 9px; color: #6b7280; }
        .badge { display: inline-block; padding: 2px 8px; border: 1px solid #111827; font-size: 9px; font-weight: bold; }
    </style>
</head>
<body>
@php
    $hargaSatuan = (float) ($event->price ?? 0);
    $jumlahTiket = max(1, (int) ($tamu->quantity ?? 1));
    $total = $hargaSatuan * $jumlahTiket;
    $rp = static fn ($nilai) => 'Rp '.number_format((float) $nilai, 0, ',', '.');
    $tanggalEvent = $event->event_date?->locale('id')->translatedFormat('d F Y, H:i').' WIB';
@endphp

<div class="header">
    <div class="brand">{{ strtoupper(config('app.name', 'EVENTKU')) }}</div>
    <div class="brand-sub">BUKTI TRANSAKSI TIKET</div>
    <div class="doc-title">No. {{ $tamu->ticket_code }}</div>
</div>

<p class="section-title">Data Pemesan</p>
<table class="data">
    <tr><td class="label">Nama</td><td>{{ $tamu->name }}</td></tr>
    <tr><td class="label">Email</td><td>{{ $tamu->email }}</td></tr>
    <tr><td class="label">No. HP</td><td>{{ $tamu->phone ?: '-' }}</td></tr>
    <tr><td class="label">Tanggal Transaksi</td><td>{{ $tamu->created_at?->locale('id')->translatedFormat('d F Y, H:i') }} WIB</td></tr>
    <tr><td class="label">Status Pembayaran</td><td><span class="badge">{{ $tamu->payment_status_label }}</span></td></tr>
</table>

<p class="section-title">Detail Event</p>
<table class="data">
    <tr><td class="label">Event</td><td>{{ $event->title }}</td></tr>
    <tr><td class="label">Tanggal &amp; Waktu</td><td>{{ $tanggalEvent }}</td></tr>
    <tr><td class="label">Lokasi</td><td>{{ $event->location ?: '-' }}</td></tr>
    <tr><td class="label">Tipe Tiket</td><td>{{ $tamu->ticket_type_label }}</td></tr>
    <tr><td class="label">Jumlah Tiket</td><td>{{ $jumlahTiket }} tiket</td></tr>
    <tr><td class="label">Harga Satuan</td><td>{{ $rp($hargaSatuan) }}</td></tr>
    <tr class="total-row"><td class="label" style="color:#111827;">Total</td><td>{{ $rp($total) }}</td></tr>
</table>

<p class="section-title">QR Code Check-in</p>
<div class="qr-box">
    <img src="{{ $qrImage }}" alt="QR Code {{ $tamu->ticket_code }}">
    <div class="qr-code">{{ $tamu->ticket_code }}</div>
    <div class="note">Tunjukkan QR Code ini kepada petugas di pintu masuk acara.</div>
</div>

<div class="footer">
    Dokumen ini dibuat otomatis oleh sistem {{ config('app.name', 'Eventku') }} dan sah tanpa tanda tangan.
    Jangan bagikan QR Code ini kepada orang lain.
</div>
</body>
</html>
