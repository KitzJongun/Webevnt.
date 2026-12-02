<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EmailQueue;
use App\Models\Tamu;
use App\Services\BuktiEmailQueueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class BuktiEmailController extends Controller
{
    public function __construct(
        private readonly BuktiEmailQueueService $queue,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', 'in:pending,terkirim,gagal'],
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = EmailQueue::query()->latest('id');

        $query->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status));

        $query->when($filters['search'] ?? null, function ($query, string $search) {
            $query->where(function ($query) use ($search) {
                $query->where('email', 'like', "%{$search}%")
                    ->orWhere('nama', 'like', "%{$search}%")
                    ->orWhere('kode_transaksi', 'like', "%{$search}%");
            });
        });

        $rows = $query->paginate((int) ($filters['per_page'] ?? 15))->withQueryString();

        return response()->json([
            'success' => true,
            'data' => array_map(fn (EmailQueue $item) => [
                'id' => $item->id,
                'email' => $item->email,
                'nama' => $item->nama,
                'kode_transaksi' => $item->kode_transaksi,
                'status' => $item->status,
                'status_label' => $item->status_label,
                'attempts' => $item->attempts,
                'error' => $item->error,
                'file_bukti' => $item->file_bukti,
                'url_bukti' => $item->url_bukti,
                'created_at' => $item->created_at?->toIso8601String(),
                'created_at_label' => $item->created_at
                    ? $item->created_at->locale('id')->translatedFormat('d M Y, H:i').' WIB'
                    : null,
                'sent_at' => $item->sent_at?->toIso8601String(),
                'sent_at_label' => $item->sent_at
                    ? $item->sent_at->locale('id')->translatedFormat('d M Y, H:i').' WIB'
                    : null,
            ], $rows->items()),
            'meta' => [
                'current_page' => $rows->currentPage(),
                'last_page' => $rows->lastPage(),
                'per_page' => $rows->perPage(),
                'total' => $rows->total(),
                'from' => $rows->firstItem(),
                'to' => $rows->lastItem(),
            ],
            'ringkasan' => $this->queue->ringkasan(),
        ]);
    }

    /**
     * Kirim bukti transaksi untuk satu tamu (langsung masuk antrean).
     */
    public function kirim(Tamu $tamu): JsonResponse
    {
        $tamu->loadMissing('event');

        $hasil = $this->queue->antrikanEmail($tamu);

        if ($hasil['diantrikan'] === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Email '.$tamu->email.' tidak valid atau bukti transaksi sudah ada di antrean.',
            ], 422);
        }

        // Kirim langsung item yang baru diantrekan (tidak tergantung urutan antrean).
        $kirimHasil = ['terkirim' => false, 'gagal' => false, 'error' => null];
        try {
            $itemBaru = EmailQueue::query()
                ->where('kode_transaksi', $tamu->ticket_code)
                ->where('email', $tamu->email)
                ->whereIn('status', [EmailQueue::STATUS_PENDING, EmailQueue::STATUS_TERKIRIM])
                ->latest('id')
                ->first();
            if ($itemBaru) {
                $kirimHasil = $this->queue->kirimSatu($itemBaru);
            }
        } catch (Throwable $exception) {
            report($exception);
            $kirimHasil['error'] = $exception->getMessage();
        }

        $message = 'Bukti transaksi '.$tamu->ticket_code.' masuk antrean email untuk '.$tamu->email.'.';
        if ($kirimHasil['terkirim']) {
            $message = 'Bukti transaksi '.$tamu->ticket_code.' berhasil dikirim ke '.$tamu->email.'.';
        } elseif ($kirimHasil['gagal']) {
            $message = 'Bukti transaksi '.$tamu->ticket_code.' masuk antrean, namun pengiriman gagal: '.($kirimHasil['error'] ?? '').' Cek halaman Bukti Email.';
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => array_merge($hasil, ['proses' => $kirimHasil]),
        ]);
    }

    /**
     * Masukkan semua transaksi ke antrean email.
     */
    public function kirimSemua(): JsonResponse
    {
        $hasil = $this->queue->antrikanSemua();

        $kirimHasil = [];
        try {
            $kirimHasil = $this->queue->prosesAntrean(5);
        } catch (Throwable $exception) {
            report($exception);
        }

        $message = $hasil['diantrikan'] > 0
            ? $hasil['diantrikan'].' transaksi masuk antrean email.'
            : 'Tidak ada transaksi baru yang perlu diantrekan.';
        if (($kirimHasil['terkirim'] ?? 0) > 0) {
            $message .= ' '.$kirimHasil['terkirim'].' email langsung terkirim.';
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => array_merge($hasil, ['proses' => $kirimHasil]),
        ]);
    }

    /**
     * Masukkan transaksi terpilih (berdasarkan id tamu) ke antrean email.
     */
    public function kirimTerpilih(Request $request): JsonResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:tamu,id'],
        ]);

        $transaksi = Tamu::query()->whereIn('id', $data['ids'])->get();

        $hasil = $this->queue->antrikanEmail($transaksi);

        $kirimHasil = [];
        try {
            $kirimHasil = $this->queue->prosesAntrean(5);
        } catch (Throwable $exception) {
            report($exception);
        }

        $message = $hasil['diantrikan'] > 0
            ? $hasil['diantrikan'].' transaksi terpilih masuk antrean email.'
            : 'Tidak ada transaksi terpilih yang perlu diantrekan.';
        if (($kirimHasil['terkirim'] ?? 0) > 0) {
            $message .= ' '.$kirimHasil['terkirim'].' email langsung terkirim.';
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => array_merge($hasil, ['proses' => $kirimHasil]),
        ]);
    }

    /**
     * Kembalikan email gagal/terkirim ke antrean untuk dikirim ulang.
     */
    public function kirimUlang(EmailQueue $emailQueue): JsonResponse
    {
        $this->queue->kirimUlang($emailQueue);

        $kirimHasil = ['terkirim' => false, 'gagal' => false, 'error' => null];
        try {
            $kirimHasil = $this->queue->kirimSatu($emailQueue);
        } catch (Throwable $exception) {
            report($exception);
            $kirimHasil['error'] = $exception->getMessage();
        }

        $message = 'Email untuk '.$emailQueue->kode_transaksi.' dikembalikan ke antrean.';
        if ($kirimHasil['terkirim']) {
            $message = 'Email untuk '.$emailQueue->kode_transaksi.' berhasil dikirim ulang.';
        } elseif ($kirimHasil['gagal']) {
            $message = 'Gagal kirim ulang: '.($kirimHasil['error'] ?? '').'';
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => ['proses' => $kirimHasil],
        ]);
    }

    /**
     * Proses antrean email yang masih pending (dipanggil dari UI admin).
     */
    public function proses(Request $request): JsonResponse
    {
        $data = $request->validate([
            'batch' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $hasil = $this->queue->prosesAntrean($data['batch'] ?? null);

        return response()->json([
            'success' => true,
            'message' => 'Worker email bukti transaksi selesai dijalankan.',
            'data' => $hasil,
        ]);
    }
}
