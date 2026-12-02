<?php

namespace App\Services;

use App\Mail\BuktiTransaksiMail;
use App\Models\EmailQueue;
use App\Models\Tamu;
use App\Services\TicketQrService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class BuktiEmailQueueService
{
    public function __construct(
        private readonly BuktiPdfService $buktiPdfService,
        private readonly TicketQrService $ticketQrService,
    ) {
    }

    /**
     * Masukkan 1..n transaksi ke antrean email.
     *
     * Transaksi tanpa email valid atau yang sudah punya antrean aktif
     * (pending / terkirim) akan dilewati.
     *
     * @param  Tamu|iterable<int, Tamu>  $transaksi
     * @return array{diantrikan: int, dilewati: int}
     */
    public function antrikanEmail(Tamu|iterable $transaksi): array
    {
        $daftar = $transaksi instanceof Tamu ? [$transaksi] : $transaksi;

        $hasil = ['diantrikan' => 0, 'dilewati' => 0];

        foreach ($daftar as $tamu) {
            if (! $tamu instanceof Tamu) {
                continue;
            }

            $email = trim((string) $tamu->email);

            if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
                $hasil['dilewati']++;

                continue;
            }

            if ($this->sudahDiAntrekan((string) $tamu->ticket_code, $email)) {
                $hasil['dilewati']++;

                continue;
            }

            EmailQueue::query()->create([
                'email' => $email,
                'nama' => (string) $tamu->name,
                'kode_transaksi' => (string) $tamu->ticket_code,
                'file_bukti' => null,
                'status' => EmailQueue::STATUS_PENDING,
                'error' => null,
                'attempts' => 0,
                'created_at' => now(),
                'sent_at' => null,
            ]);

            $hasil['diantrikan']++;
        }

        return $hasil;
    }

    /**
     * Masukkan seluruh transaksi yang punya email ke antrean.
     *
     * @return array{diantrikan: int, dilewati: int, total: int}
     */
    public function antrikanSemua(): array
    {
        $hasil = ['diantrikan' => 0, 'dilewati' => 0, 'total' => 0];

        Tamu::query()
            ->whereNotNull('email')
            ->where('kirim_email', true)
            ->orderBy('id')
            ->chunk(200, function ($rows) use (&$hasil) {
                $hasil['total'] += $rows->count();
                $sub = $this->antrikanEmail($rows);
                $hasil['diantrikan'] += $sub['diantrikan'];
                $hasil['dilewati'] += $sub['dilewati'];
            });

        return $hasil;
    }

    /**
     * Kembalikan satu email ke antrean (dipakai tombol "Kirim Ulang").
     */
    public function kirimUlang(EmailQueue $item): void
    {
        $item->update([
            'status' => EmailQueue::STATUS_PENDING,
            'attempts' => 0,
            'error' => null,
            'sent_at' => null,
        ]);
    }

    /**
     * Proses satu item antrean spesifik (digunakan tombol Kirim Ulang / Kirim Bukti
     * agar email yang dipilih benar-benar terkirim, tidak tergantung urutan antrean).
     *
     * @return array{terkirim: bool, gagal: bool, error: ?string}
     */
    public function kirimSatu(EmailQueue $item): array
    {
        $maxAttempts = max(1, (int) config('bukti_email.max_attempts', 3));

        $item->refresh();
        if ($item->status !== EmailQueue::STATUS_PENDING) {
            // Reset dulu agar bisa diproses.
            $item->update([
                'status' => EmailQueue::STATUS_PENDING,
                'attempts' => 0,
                'error' => null,
                'sent_at' => null,
            ]);
        }

        $tamu = Tamu::query()
            ->with('event')
            ->where('ticket_code', $item->kode_transaksi)
            ->first();

        try {
            if (! $tamu) {
                throw new \RuntimeException('Transaksi '.$item->kode_transaksi.' tidak ditemukan.');
            }

            if (! $tamu->event) {
                throw new \RuntimeException('Event untuk transaksi '.$item->kode_transaksi.' tidak ditemukan.');
            }

            $pathPdf = $this->buktiPdfService->pastikanFile($tamu);
            $ringkasan = $this->buktiPdfService->ringkasan($tamu);

            $qrImage = $this->ticketQrService->ensureQr($tamu);
            if (! is_string($qrImage) || $qrImage === '') {
                $qrImage = is_string($tamu->qr_image) ? $tamu->qr_image : null;
            }

            Mail::to($item->email)->send(new BuktiTransaksiMail(
                namaPenerima: (string) $item->nama,
                kodeTransaksi: (string) $item->kode_transaksi,
                ringkasan: $ringkasan,
                pathPdf: $pathPdf,
                qrImage: $qrImage,
            ));

            $item->update([
                'status' => EmailQueue::STATUS_TERKIRIM,
                'file_bukti' => $this->buktiPdfService->pathRelatif((string) $item->kode_transaksi),
                'error' => null,
                'sent_at' => now(),
            ]);

            $tamu->update(['email_sent_at' => now()]);

            return ['terkirim' => true, 'gagal' => false, 'error' => null];
        } catch (Throwable $exception) {
            $attempts = (int) $item->attempts + 1;
            $permanen = $attempts >= $maxAttempts;

            $item->update([
                'attempts' => $attempts,
                'status' => $permanen ? EmailQueue::STATUS_GAGAL : EmailQueue::STATUS_PENDING,
                'error' => Str::limit($exception->getMessage(), 900),
            ]);

            Log::warning('Gagal mengirim email bukti transaksi.', [
                'kode_transaksi' => $item->kode_transaksi,
                'email' => $item->email,
                'attempts' => $attempts,
                'permanen' => $permanen,
                'error' => $exception->getMessage(),
            ]);

            return ['terkirim' => false, 'gagal' => true, 'error' => $exception->getMessage()];
        }
    }

    /**
     * Kirim bukti transaksi untuk satu tiket tertentu.
     *
     * Berbeda dari prosesAntrean() yang mengambil antrean paling lama, method ini
     * memastikan email yang dikirim benar-benar milik tiket yang sedang diproses.
     *
     * @return array{terkirim: bool, gagal: bool, dilewati: bool, sudah_terkirim: bool, error: ?string}
     */
    public function kirimBuktiUntuk(Tamu $tamu): array
    {
        $tamu->loadMissing('event');

        $hasil = [
            'terkirim' => false,
            'gagal' => false,
            'dilewati' => false,
            'sudah_terkirim' => false,
            'error' => null,
        ];

        $email = trim((string) $tamu->email);

        if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false || ! (bool) ($tamu->kirim_email ?? true)) {
            $hasil['dilewati'] = true;

            return $hasil;
        }

        $this->antrikanEmail($tamu);

        $item = EmailQueue::query()
            ->where('kode_transaksi', (string) $tamu->ticket_code)
            ->where('email', $email)
            ->orderByDesc('id')
            ->first();

        if (! $item) {
            $hasil['gagal'] = true;
            $hasil['error'] = 'Antrean email untuk tiket ini tidak ditemukan.';

            return $hasil;
        }

        if ($item->status === EmailQueue::STATUS_TERKIRIM) {
            $hasil['terkirim'] = true;
            $hasil['sudah_terkirim'] = true;

            return $hasil;
        }

        $pengiriman = $this->kirimSatu($item);

        return [
            'terkirim' => $pengiriman['terkirim'],
            'gagal' => $pengiriman['gagal'],
            'dilewati' => false,
            'sudah_terkirim' => false,
            'error' => $pengiriman['error'],
        ];
    }

    /**
     * Proses antrean: ambil sejumlah email pending lalu kirim satu per satu.
     *
     * @return array{diproses: int, terkirim: int, gagal: int, sisa_kuota: int, batas_harian: int, berhenti: ?string}
     */
    public function prosesAntrean(?int $batas = null): array
    {
        $batas = max(1, $batas ?? (int) config('bukti_email.batch', 20));
        $limitHarian = max(0, (int) config('bukti_email.daily_limit', 500));
        $maxAttempts = max(1, (int) config('bukti_email.max_attempts', 3));
        $jedaMikro = max(0, (int) config('bukti_email.delay_ms', 500)) * 1000;

        $terkirimHariIni = EmailQueue::query()
            ->where('status', EmailQueue::STATUS_TERKIRIM)
            ->whereDate('sent_at', now()->toDateString())
            ->count();

        $sisaKuota = max(0, $limitHarian - $terkirimHariIni);

        $hasil = [
            'diproses' => 0,
            'terkirim' => 0,
            'gagal' => 0,
            'sisa_kuota' => $sisaKuota,
            'batas_harian' => $limitHarian,
            'berhenti' => null,
        ];

        if ($sisaKuota === 0) {
            $hasil['berhenti'] = 'Batas kirim harian ('.$limitHarian.' email) sudah tercapai. Worker akan melanjutkan besok.';

            return $hasil;
        }

        $antrean = EmailQueue::query()
            ->where('status', EmailQueue::STATUS_PENDING)
            ->orderBy('id')
            ->limit(min($batas, $sisaKuota))
            ->get();

        foreach ($antrean as $item) {
            // Pastikan data transaksi masih ada.
            $tamu = Tamu::query()
                ->with('event')
                ->where('ticket_code', $item->kode_transaksi)
                ->first();

            try {
                if (! $tamu) {
                    throw new \RuntimeException('Transaksi '.$item->kode_transaksi.' tidak ditemukan.');
                }

                if (! $tamu->event) {
                    throw new \RuntimeException('Event untuk transaksi '.$item->kode_transaksi.' tidak ditemukan.');
                }

                $pathPdf = $this->buktiPdfService->pastikanFile($tamu);
                $ringkasan = $this->buktiPdfService->ringkasan($tamu);

                $qrImage = $this->ticketQrService->ensureQr($tamu);
                if (! is_string($qrImage) || $qrImage === '') {
                    $qrImage = is_string($tamu->qr_image) ? $tamu->qr_image : null;
                }

                Mail::to($item->email)->send(new BuktiTransaksiMail(
                    namaPenerima: (string) $item->nama,
                    kodeTransaksi: (string) $item->kode_transaksi,
                    ringkasan: $ringkasan,
                    pathPdf: $pathPdf,
                    qrImage: $qrImage,
                ));

                $item->update([
                    'status' => EmailQueue::STATUS_TERKIRIM,
                    'file_bukti' => $this->buktiPdfService->pathRelatif((string) $item->kode_transaksi),
                    'error' => null,
                    'sent_at' => now(),
                ]);

                $tamu->update(['email_sent_at' => now()]);

                $hasil['terkirim']++;
            } catch (Throwable $exception) {
                $attempts = (int) $item->attempts + 1;
                $permanen = $attempts >= $maxAttempts;

                $item->update([
                    'attempts' => $attempts,
                    'status' => $permanen ? EmailQueue::STATUS_GAGAL : EmailQueue::STATUS_PENDING,
                    'error' => Str::limit($exception->getMessage(), 900),
                ]);

                $hasil['gagal']++;

                Log::warning('Gagal mengirim email bukti transaksi.', [
                    'kode_transaksi' => $item->kode_transaksi,
                    'email' => $item->email,
                    'attempts' => $attempts,
                    'permanen' => $permanen,
                    'error' => $exception->getMessage(),
                ]);
            }

            $hasil['diproses']++;
            $hasil['sisa_kuota'] = max(0, $limitHarian - $terkirimHariIni - $hasil['terkirim']);

            if ($jedaMikro > 0) {
                usleep($jedaMikro);
            }
        }

        if ($hasil['sisa_kuota'] === 0 && $hasil['diproses'] < $antrean->count()) {
            $hasil['berhenti'] = 'Batas kirim harian ('.$limitHarian.' email) tercapai di tengah proses.';
        }

        return $hasil;
    }

    /**
     * @return array{pending: int, terkirim: int, gagal: int, terkirim_hari_ini: int, batas_harian: int, sisa_kuota_hari_ini: int}
     */
    public function ringkasan(): array
    {
        $batasHarian = max(0, (int) config('bukti_email.daily_limit', 500));

        $terkirimHariIni = EmailQueue::query()
            ->where('status', EmailQueue::STATUS_TERKIRIM)
            ->whereDate('sent_at', now()->toDateString())
            ->count();

        return [
            'pending' => EmailQueue::query()->where('status', EmailQueue::STATUS_PENDING)->count(),
            'terkirim' => EmailQueue::query()->where('status', EmailQueue::STATUS_TERKIRIM)->count(),
            'gagal' => EmailQueue::query()->where('status', EmailQueue::STATUS_GAGAL)->count(),
            'terkirim_hari_ini' => $terkirimHariIni,
            'batas_harian' => $batasHarian,
            'sisa_kuota_hari_ini' => max(0, $batasHarian - $terkirimHariIni),
        ];
    }

    private function sudahDiAntrekan(string $kodeTransaksi, string $email): bool
    {
        return EmailQueue::query()
            ->where('kode_transaksi', $kodeTransaksi)
            ->where('email', $email)
            ->whereIn('status', [EmailQueue::STATUS_PENDING, EmailQueue::STATUS_TERKIRIM])
            ->exists();
    }
}
