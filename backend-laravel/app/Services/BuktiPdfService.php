<?php

namespace App\Services;

use App\Models\Tamu;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Support\Facades\File;
use RuntimeException;
use Throwable;

class BuktiPdfService
{
    public function __construct(
        private readonly TicketQrService $ticketQrService,
    ) {
    }

    /**
     * Folder penyimpanan PDF (dibuat otomatis bila belum ada).
     */
    public function direktori(): string
    {
        $path = (string) config('bukti_email.pdf_path', 'uploads/bukti');
        if (trim($path) === '') {
            $path = 'uploads/bukti';
        }

        return public_path($path);
    }

    /**
     * Nama file bukti untuk sebuah kode transaksi, mis. bukti_EVT-AB12CD34.pdf
     */
    public function namaFile(string $kodeTransaksi): string
    {
        $aman = preg_replace('/[^A-Za-z0-9_\-]/', '', $kodeTransaksi) ?? '';

        if ($aman === '') {
            throw new RuntimeException('Kode transaksi tidak valid.');
        }

        return 'bukti_'.$aman.'.pdf';
    }

    public function pathFile(string $kodeTransaksi): string
    {
        $path = $this->direktori().DIRECTORY_SEPARATOR.$this->namaFile($kodeTransaksi);
        if (trim($path) === '') {
            throw new RuntimeException('Path file PDF bukti transaksi kosong.');
        }

        return $path;
    }

    /**
     * Path relatif terhadap public/ (untuk disimpan di kolom file_bukti).
     */
    public function pathRelatif(string $kodeTransaksi): string
    {
        return trim((string) config('bukti_email.pdf_path', 'uploads/bukti'), '/').'/'.$this->namaFile($kodeTransaksi);
    }

    /**
     * Pastikan PDF bukti transaksi ada di disk, lalu kembalikan path absolutnya.
     *
     * PDF dibuat saat worker berjalan (bukan saat antre) agar tombol "Kirim Semua"
     * tetap cepat dan tidak terkena timeout HTTP.
     */
    public function pastikanFile(Tamu $tamu): string
    {
        $tamu->loadMissing('event');

        if (! $tamu->event) {
            throw new RuntimeException('Event untuk transaksi '.$tamu->ticket_code.' tidak ditemukan.');
        }

        $path = $this->pathFile($tamu->ticket_code);

        if (is_file($path) && filesize($path) > 0) {
            return $path;
        }

        $this->buatDirektori();

        $qrImage = $this->ticketQrService->ensureQr($tamu);

        if (! is_string($qrImage) || $qrImage === '') {
            throw new RuntimeException('QR Code check-in untuk transaksi '.$tamu->ticket_code.' belum tersedia.');
        }

        try {
            $html = view('pdf.bukti', [
                'tamu' => $tamu,
                'event' => $tamu->event,
                'qrImage' => $qrImage,
            ])->render();

            $tempDir = sys_get_temp_dir();
            if (! is_string($tempDir) || trim($tempDir) === '' || ! is_dir($tempDir) || ! is_writable($tempDir)) {
                $tempDir = storage_path('app/tmp');
            }
            if (! is_dir($tempDir)) {
                @mkdir($tempDir, 0775, true);
            }
            $fontCache = storage_path('app/dompdf-font-cache');
            if (! is_dir($fontCache)) {
                @mkdir($fontCache, 0775, true);
            }

            $options = new Options();
            $options->set('isRemoteEnabled', false);
            $options->set('isHtml5ParserEnabled', true);
            $options->set('defaultFont', 'DejaVu Sans');
            $options->set('tempDir', $tempDir);
            $options->set('fontCache', $fontCache);
            // Nonaktifkan subsetting font agar tidak bergantung pada tempnam()
            // yang rentan gagal dengan "Path must not be empty" di beberapa lingkungan.
            $options->set('isFontSubsettingEnabled', false);

            $dompdf = new Dompdf($options);
            $dompdf->loadHtml($html, 'UTF-8');
            $dompdf->setPaper('A4', 'portrait');
            $dompdf->render();

            $pdf = $dompdf->output();

            if (! is_string($pdf) || $pdf === '') {
                throw new RuntimeException('PDF bukti transaksi kosong.');
            }

            File::put($path, $pdf);
        } catch (Throwable $exception) {
            report($exception);

            throw new RuntimeException(
                'Gagal membuat PDF bukti transaksi: '.$exception->getMessage(),
                0,
                $exception,
            );
        }

        return $path;
    }

    public function buatDirektori(): void
    {
        $dir = $this->direktori();

        if (! File::isDirectory($dir)) {
            File::makeDirectory($dir, 0755, true);
        }
    }

    /**
     * @return array<string, string> ringkasan untuk ditampilkan di email
     */
    public function ringkasan(Tamu $tamu): array
    {
        $event = $tamu->event;
        $harga = (float) ($event?->price ?? 0);
        $jumlah = max(1, (int) ($tamu->quantity ?? 1));

        return [
            'nama' => (string) $tamu->name,
            'email' => (string) $tamu->email,
            'kode_transaksi' => (string) $tamu->ticket_code,
            'event' => (string) ($event?->title ?? '-'),
            'tanggal_event' => $event?->event_date?->locale('id')->translatedFormat('d F Y, H:i').' WIB' ?? '-',
            'lokasi' => (string) ($event?->location ?? '-'),
            'tipe_tiket' => (string) $tamu->ticket_type_label,
            'jumlah_tiket' => (string) $jumlah,
            'harga_satuan' => 'Rp '.number_format($harga, 0, ',', '.'),
            'total' => 'Rp '.number_format($harga * $jumlah, 0, ',', '.'),
            'status_pembayaran' => (string) $tamu->payment_status_label,
        ];
    }
}
