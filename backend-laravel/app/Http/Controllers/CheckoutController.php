<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Http\Resources\TamuResource;
use App\Models\Event;
use App\Models\Tamu;
use App\Services\BuktiEmailQueueService;
use App\Services\MidtransService;
use App\Services\TicketQrService;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly TicketService $ticketService,
        private readonly TicketQrService $ticketQrService,
        private readonly BuktiEmailQueueService $emailQueue,
        private readonly MidtransService $midtrans,
    ) {
    }

    public function store(CheckoutRequest $request): JsonResponse
    {
        $data = $request->validated();
        $event = Event::query()->findOrFail($data['event_id']);
        $user = $request->user('sanctum');

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan login atau registrasi terlebih dahulu untuk memesan tiket.',
            ], 401);
        }

        $name = $user->name;
        $email = $user->email;

        $kirimEmail = null;
        foreach (['kirim_email', 'request_email', 'email_requested', 'kirim_bukti', 'send_email', 'mau_email'] as $key) {
            if (array_key_exists($key, $data) && $data[$key] !== null) {
                $kirimEmail = filter_var($data[$key], FILTER_VALIDATE_BOOLEAN);
                break;
            }
        }

        $tamu = $this->ticketService->create($event, [
            'name' => $name,
            'email' => $email,
            'phone' => trim($data['phone']),
            'ticket_type' => $data['ticket_type'] ?? 'regular',
            'quantity' => $data['quantity'] ?? 1,
            'payment_method' => $data['payment_method'] ?? null,
            'kirim_email' => $kirimEmail ?? true,
        ]);
        $qrImage = null;
        try {
            $qrImage = $this->ticketQrService->ensureQr($tamu, true);
        } catch (\Throwable $exception) {
            // QR Code bisa dibuat menyusul (saat pembayaran lunas atau tiket dibuka),
            // jadi kegagalan Java Service tidak boleh membatalkan pemesanan.
            report($exception);
        }

        $tamu->load('event');

        // Integrasi payment gateway (Midtrans Snap). Hanya dijalankan jika dikonfigurasi.
        $payment = null;
        if ($this->midtrans->isConfigured()) {
            try {
                $result = $this->midtrans->createSnapTransaction($tamu);
                $tamu->update([
                    'payment_gateway' => 'midtrans',
                    'payment_order_id' => $result['order_id'],
                    'snap_token' => $result['token'],
                    'snap_redirect_url' => $result['redirect_url'],
                ]);
                $payment = [
                    'gateway' => 'midtrans',
                    'order_id' => $result['order_id'],
                    'token' => $result['token'],
                    'snap_token' => $result['token'],
                    'redirect_url' => $result['redirect_url'],
                    'payment_url' => $result['redirect_url'],
                    'client_key' => $this->midtrans->clientKey(),
                ];
            } catch (\Throwable $exception) {
                report($exception);
                $payment = [
                    'gateway' => 'midtrans',
                    'error' => 'Gagal membuat transaksi pembayaran. Silakan coba lagi.',
                ];
            }
        }

        // Email bukti transaksi (PDF + QR) dikirim setelah pembayaran dikonfirmasi lunas,
        // bukan saat checkout (status pembayaran masih pending). Lihat updatePayment.

        return response()->json([
            'success' => true,
            'message' => $qrImage !== null
                ? 'Pemesanan tiket berhasil. QR Code siap digunakan.'
                : 'Pemesanan tiket berhasil. QR Code akan dibuat saat pembayaran dikonfirmasi.',
            'data' => array_merge((new TamuResource($tamu->fresh('event')))->resolve(), [
                'qr_image' => $qrImage,
                'qr_available' => $qrImage !== null,
                'qr_content' => $tamu->qr_token,
                'payment' => $payment,
                'token' => $tamu->snap_token,
                'snap_token' => $tamu->snap_token,
                'redirect_url' => $tamu->snap_redirect_url,
                'snap_redirect_url' => $tamu->snap_redirect_url,
                'payment_url' => $tamu->snap_redirect_url,
                'payment_order_id' => $tamu->payment_order_id,
            ]),
        ], 201);
    }

    public function show(string $qrToken): JsonResponse
    {
        $tamu = Tamu::query()
            ->with('event')
            ->where('qr_token', $qrToken)
            ->first();

        if (! $tamu) {
            return response()->json([
                'success' => false,
                'message' => 'Tiket tidak ditemukan. Periksa kembali tautan tiket Anda.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $this->ticketData($tamu, true),
        ]);
    }

    public function lookup(Request $request): JsonResponse
    {
        $data = $request->validate([
            'ticket_code' => ['required', 'string', 'max:30'],
            'email' => ['required', 'email', 'max:150'],
        ], [
            'ticket_code.required' => 'Kode tiket wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
        ]);

        $tamu = Tamu::query()
            ->with('event')
            ->where('ticket_code', strtoupper(trim($data['ticket_code'])))
            ->whereRaw('LOWER(email) = ?', [strtolower(trim($data['email']))])
            ->first();

        if (! $tamu) {
            return response()->json([
                'success' => false,
                'message' => 'Tiket tidak ditemukan. Periksa kode tiket dan email Anda.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Tiket ditemukan.',
            'data' => $this->ticketData($tamu, false),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function ticketData(Tamu $tamu, bool $maskContact): array
    {
        $payload = (new TamuResource($tamu))->resolve();

        $qrImage = null;
        if ($tamu->payment_status === Tamu::PAYMENT_PAID) {
            $qrImage = $this->ticketQrService->ensureQr($tamu);
        }

        if ($maskContact) {
            $payload['email'] = $this->maskEmail($tamu->email);
            $payload['phone'] = $this->maskPhone($tamu->phone);
        }

        return array_merge($payload, [
            'qr_image' => $qrImage,
            'qr_available' => $qrImage !== null,
            'qr_content' => $tamu->qr_token,
            'contact_masked' => $maskContact,
        ]);
    }

    private function maskEmail(string $email): string
    {
        [$local, $domain] = array_pad(explode('@', $email, 2), 2, '');
        $visible = substr($local, 0, min(2, strlen($local)));

        return $visible.'***@'.$domain;
    }

    public function uploadProof(Request $request, string $qrToken): JsonResponse
    {
        $tamu = Tamu::query()->where('qr_token', $qrToken)->first();
        if (! $tamu) {
            return response()->json(['success' => false, 'message' => 'Tiket tidak ditemukan.'], 404);
        }
        if ($tamu->payment_status === Tamu::PAYMENT_PAID) {
            return response()->json([
                'success' => false,
                'message' => 'Pembayaran tiket ini sudah lunas.',
            ], 422);
        }

        if ($tamu->payment_status === Tamu::PAYMENT_REFUNDED) {
            return response()->json([
                'success' => false,
                'message' => 'Tiket ini sudah direfund.',
            ], 422);
        }

        if ($tamu->payment_status === Tamu::PAYMENT_PENDING && $tamu->payment_proof) {
            return response()->json([
                'success' => false,
                'message' => 'Bukti pembayaran sudah diunggah. Menunggu verifikasi petugas.',
            ], 422);
        }

        $request->validate([
            'payment_proof' => ['required', 'file', 'image', 'max:2048'],
        ]);
        $path = $request->file('payment_proof')->store('payment_proofs', 'public');
        $tamu->update([
            'payment_proof' => $path,
            'payment_status' => Tamu::PAYMENT_PENDING,
            'payment_method' => $tamu->payment_method ?: 'transfer',
            'payment_note' => null,
        ]);
        $tamu->refresh();

        return response()->json([
            'success' => true,
            'message' => 'Bukti pembayaran berhasil diunggah. Menunggu verifikasi petugas.',
            'data' => [
                'payment_proof' => \App\Http\Controllers\Controller::normalizeStorageUrl('/storage/'.$path),
                'payment_status' => $tamu->payment_status,
                'payment_status_label' => $tamu->payment_status_label,
            ],
        ]);
    }

    public function invoice(string $qrToken)
    {
        $tamu = Tamu::query()->with('event')->where('qr_token', $qrToken)->first();
        if (! $tamu) {
            return response()->json(['success' => false, 'message' => 'Tiket tidak ditemukan.'], 404);
        }
        $event = $tamu->event;
        $html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice '.$tamu->ticket_code.'</title>'
            .'<style>body{font-family:sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;}td,th{padding:8px;border-bottom:1px solid #ddd;}</style></head><body>'
            .'<h1>Invoice Tiket — Texora</h1>'
            .'<p>Kode Tiket: '.$tamu->ticket_code.'</p>'
            .'<table><tr><th>Item</th><th>Detail</th></tr>'
            .'<tr><td>Nama</td><td>'.e($tamu->name).'</td></tr>'
            .'<tr><td>Email</td><td>'.e($tamu->email).'</td></tr>'
            .'<tr><td>Event</td><td>'.e($event?->title).'</td></tr>'
            .'<tr><td>Tipe Tiket</td><td>'.e($tamu->ticket_type_label).'</td></tr>'
            .'<tr><td>Jumlah</td><td>'.(int)$tamu->quantity.'</td></tr>'
            .'<tr><td>Status Pembayaran</td><td>'.e($tamu->payment_status_label).'</td></tr>'
            .'<tr><td>Metode</td><td>'.e($tamu->payment_method ?? '-').'</td></tr>'
            .'</table></body></html>';
        return response($html)->header('Content-Type', 'text/html');
    }

    private function maskPhone(string $phone): string
    {
        if (strlen($phone) <= 6) {
            return '****';
        }

        return substr($phone, 0, 4).'****'.substr($phone, -2);
    }
}
