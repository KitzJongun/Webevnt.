<?php

namespace App\Http\Controllers;

use App\Http\Resources\TamuResource;
use App\Models\Tamu;
use App\Services\BuktiEmailQueueService;
use App\Services\MidtransService;
use App\Services\TicketQrService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class PaymentController extends Controller
{
    public function __construct(
        private readonly MidtransService $midtrans,
        private readonly TicketQrService $ticketQrService,
        private readonly BuktiEmailQueueService $emailQueue,
    ) {
    }

    /**
     * Endpoint notifikasi webhook dari Midtrans (publik, tanpa auth).
     */
    public function notification(Request $request): JsonResponse
    {
        $payload = $request->all();

        if (! $this->midtrans->verifySignature($payload)) {
            return response()->json([
                'success' => false,
                'message' => 'Signature webhook tidak valid.',
            ], 403);
        }

        $orderId = (string) ($payload['order_id'] ?? '');
        if ($orderId === '') {
            return response()->json(['success' => false, 'message' => 'order_id kosong.'], 422);
        }

        $tamu = Tamu::query()->where('payment_order_id', $orderId)->first();
        if (! $tamu) {
            // Fallback: coba cari berdasarkan ticket_code (jika order_id dibuat dari kode tiket).
            $tamu = Tamu::query()->where('ticket_code', $orderId)->first();
        }

        if (! $tamu) {
            return response()->json(['success' => false, 'message' => 'Transaksi tidak ditemukan.'], 404);
        }

        $this->applyPaymentUpdate($tamu, $payload);

        return response()->json(['success' => true]);
    }

    /**
     * Sinkronisasi status pembayaran dari Midtrans (dipanggil frontend/admin).
     */
    public function sync(Request $request, string $qrToken): JsonResponse
    {
        $tamu = Tamu::query()->where('qr_token', $qrToken)->first();
        if (! $tamu) {
            return response()->json(['success' => false, 'message' => 'Tiket tidak ditemukan.'], 404);
        }

        if (! $tamu->payment_order_id) {
            return response()->json([
                'success' => false,
                'message' => 'Tiket ini belum memiliki transaksi Midtrans.',
            ], 422);
        }

        if (! $this->midtrans->isConfigured()) {
            return response()->json([
                'success' => false,
                'message' => 'Midtrans belum dikonfigurasi.',
            ], 503);
        }

        try {
            $status = $this->midtrans->getTransactionStatus($tamu->payment_order_id);
        } catch (Throwable $exception) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil status pembayaran.',
                'error' => app()->isLocal() ? $exception->getMessage() : null,
            ], 502);
        }

        $this->applyPaymentUpdate($tamu, $status);

        $tamu->refresh()->load('event');

        return response()->json([
            'success' => true,
            'message' => 'Status pembayaran disinkronkan.',
            'data' => array_merge((new TamuResource($tamu))->resolve(), [
                'payment_status' => $tamu->payment_status,
                'payment_status_label' => $tamu->payment_status_label,
            ]),
        ]);
    }

    /**
     * Status pembayaran (tanpa hit ke Midtrans, dari DB).
     */
    public function status(string $qrToken): JsonResponse
    {
        $tamu = Tamu::query()->where('qr_token', $qrToken)->first();
        if (! $tamu) {
            return response()->json(['success' => false, 'message' => 'Tiket tidak ditemukan.'], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'qr_token' => $tamu->qr_token,
                'ticket_code' => $tamu->ticket_code,
                'payment_status' => $tamu->payment_status,
                'payment_status_label' => $tamu->payment_status_label,
                'payment_order_id' => $tamu->payment_order_id,
                'snap_token' => $tamu->snap_token,
                'snap_redirect_url' => $tamu->snap_redirect_url,
                'client_key' => $this->midtrans->clientKey(),
                'paid_at' => $tamu->paid_at?->toIso8601String(),
            ],
        ]);
    }

    private function applyPaymentUpdate(Tamu $tamu, array $payload): void
    {
        $newStatus = $this->midtrans->mapPaymentStatus($payload);
        $oldStatus = $tamu->payment_status;

        $attributes = [
            'payment_status' => $newStatus,
            'payment_payload' => $payload,
        ];

        if (isset($payload['transaction_id']) && is_string($payload['transaction_id'])) {
            $attributes['payment_transaction_id'] = $payload['transaction_id'];
        }

        if ($newStatus === Tamu::PAYMENT_PAID && $tamu->paid_at === null) {
            $attributes['paid_at'] = now();
        }

        $tamu->update($attributes);

        // Jika baru saja lunas, kirim email bukti transaksi untuk tiket ini saja.
        if ($newStatus === Tamu::PAYMENT_PAID && $oldStatus !== Tamu::PAYMENT_PAID && (bool) ($tamu->kirim_email ?? true)) {
            try {
                $this->emailQueue->kirimBuktiUntuk($tamu->fresh('event'));
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        // Jika lunas, pastikan QR code tersedia.
        if ($newStatus === Tamu::PAYMENT_PAID) {
            try {
                $this->ticketQrService->ensureQr($tamu->fresh(), true);
            } catch (Throwable $exception) {
                report($exception);
            }
        }
    }
}