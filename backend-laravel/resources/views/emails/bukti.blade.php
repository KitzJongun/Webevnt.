<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Bukti Transaksi {{ $kodeTransaksi }}</title>
</head>
<body style="margin:0;padding:0;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ea;padding:24px 0;">
    <tr>
        <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #d6d3d1;">
                <tr>
                    <td style="background:#111827;color:#ffffff;padding:20px 24px;">
                        <div style="font-size:18px;font-weight:bold;letter-spacing:2px;">{{ strtoupper(config('app.name', 'EVENTKU')) }}</div>
                        <div style="font-size:11px;opacity:0.8;letter-spacing:1px;">BUKTI TRANSAKSI TIKET</div>
                    </td>
                </tr>
                <tr>
                    <td style="padding:24px;">
                        <p style="margin:0 0 14px;font-size:14px;">Halo <strong>{{ $namaPenerima }}</strong>,</p>
                        <p style="margin:0 0 18px;font-size:13px;line-height:1.6;">
                            Terima kasih atas pembelian tiket Anda. Bukti transaksi untuk kode
                            <strong>{{ $kodeTransaksi }}</strong> terlampir pada email ini dalam bentuk PDF
                            (berisi QR Code check-in).
                        </p>

                        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;">
                            <tr>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;color:#6b7280;width:40%;">Event</td>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;">{{ $ringkasan['event'] }}</td>
                            </tr>
                            <tr>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;color:#6b7280;">Tanggal &amp; Waktu</td>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;">{{ $ringkasan['tanggal_event'] }}</td>
                            </tr>
                            <tr>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;color:#6b7280;">Lokasi</td>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;">{{ $ringkasan['lokasi'] }}</td>
                            </tr>
                            <tr>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;color:#6b7280;">Tipe Tiket</td>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;">{{ $ringkasan['tipe_tiket'] }} &times; {{ $ringkasan['jumlah_tiket'] }}</td>
                            </tr>
                            <tr>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;color:#6b7280;">Kode Tiket</td>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;font-family:Consolas,monospace;font-weight:bold;">{{ $ringkasan['kode_transaksi'] }}</td>
                            </tr>
                            <tr>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;color:#6b7280;">Status Pembayaran</td>
                                <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;">{{ $ringkasan['status_pembayaran'] }}</td>
                            </tr>
                            <tr>
                                <td style="padding:10px 0;color:#6b7280;font-weight:bold;">Total</td>
                                <td style="padding:10px 0;font-weight:bold;font-size:15px;">{{ $ringkasan['total'] }}</td>
                            </tr>
                        </table>

                        @if (! empty($qrImage))
                        @php
                            $qrBase64 = $qrImage;
                            if (str_starts_with($qrBase64, 'data:')) {
                                $comma = strpos($qrBase64, ',');
                                $qrBase64 = $comma === false ? $qrBase64 : substr($qrBase64, $comma + 1);
                            }
                            $qrSrc = $qrImage;
                            try {
                                if (isset($message) && method_exists($message, 'embedData')) {
                                    $qrSrc = $message->embedData(base64_decode($qrBase64), 'qr-code.png', 'image/png');
                                }
                            } catch (\Throwable $e) {
                                $qrSrc = $qrImage;
                            }
                        @endphp
                        <div style="margin:18px 0 0;text-align:center;">
                            <p style="margin:0 0 8px;font-size:12px;font-weight:bold;color:#1f2937;">QR Code Check-in</p>
                            <img src="{{ $qrSrc }}" alt="QR Code {{ $kodeTransaksi }}" style="width:180px;height:180px;border:1px solid #d6d3d1;padding:8px;background:#ffffff;">
                            <p style="margin:8px 0 0;font-size:11px;font-family:Consolas,monospace;font-weight:bold;letter-spacing:1px;color:#0f766e;">{{ $kodeTransaksi }}</p>
                        </div>
                        @endif

                        <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#57534e;">
                            Simpan PDF lampiran dan tunjukkan QR Code di dalamnya saat check-in.
                            Jangan bagikan QR Code tersebut kepada orang lain.
                        </p>
                    </td>
                </tr>
                <tr>
                    <td style="padding:14px 24px;background:#f4f1ea;font-size:11px;color:#78716c;">
                        Email ini dikirim otomatis oleh sistem {{ config('app.name', 'Eventku') }}.
                        Mohon tidak membalas email ini.
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
</body>
</html>
