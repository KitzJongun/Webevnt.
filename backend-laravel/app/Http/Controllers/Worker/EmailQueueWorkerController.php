<?php

namespace App\Http\Controllers\Worker;

use App\Http\Controllers\Controller;
use App\Services\BuktiEmailQueueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Endpoint publik (token-protected) untuk menjalankan worker dari cron / Task Scheduler.
 */
class EmailQueueWorkerController extends Controller
{
    public function proses(Request $request, BuktiEmailQueueService $service): JsonResponse
    {
        $data = $request->validate([
            'batch' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $hasil = $service->prosesAntrean($data['batch'] ?? null);

        return response()->json([
            'success' => true,
            'message' => 'Worker email bukti transaksi selesai dijalankan.',
            'data' => $hasil,
        ]);
    }
}
