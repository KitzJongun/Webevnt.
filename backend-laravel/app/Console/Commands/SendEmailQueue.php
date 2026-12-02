<?php

namespace App\Console\Commands;

use App\Services\BuktiEmailQueueService;
use Illuminate\Console\Command;

class SendEmailQueue extends Command
{
    protected $signature = 'emails:send-queue
                            {--limit= : Jumlah email maksimal yang diproses pada eksekusi ini}';

    protected $description = 'Kirim antrean email bukti transaksi (dibatasi kuota harian).';

    public function handle(BuktiEmailQueueService $service): int
    {
        $limit = $this->option('limit');
        $hasil = $service->prosesAntrean($limit !== null ? (int) $limit : null);

        $this->info('Worker email bukti transaksi selesai.');
        $this->line('Diproses        : '.$hasil['diproses']);
        $this->line('Terkirim        : '.$hasil['terkirim']);
        $this->line('Gagal           : '.$hasil['gagal']);
        $this->line('Sisa kuota hari : '.$hasil['sisa_kuota'].' / '.$hasil['batas_harian']);

        if ($hasil['berhenti']) {
            $this->warn($hasil['berhenti']);
        }

        return self::SUCCESS;
    }
}
