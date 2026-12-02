<?php

namespace App\Services;

use App\Models\Tamu;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class MidtransService
{
    public function isConfigured(): bool
    {
        $key = (string) config('services.midtrans.server_key');

        return $key !== '';
    }

    public function clientKey(): ?string
    {
        $key = config('services.midtrans.client_key');

        return is_string($key) && $key !== '' ? $key : null;
    }

    public function snapBaseUrl(): string
    {
        $configured = config('services.midtrans.snap_url');
        if (is_string($configured) && $configured !== '') {
            return rtrim($configured, '/');
        }

        return config('services.midtrans.is_production')
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';
    }

    public function apiBaseUrl(): string
    {
        $configured = config('services.midtrans.api_url');
        if (is_string($configured) && $configured !== '') {
            return rtrim($configured, '/');
        }

        return config('services.midtrans.is_production')
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';
    }

    /**
     * @return array{token: string, redirect_url: string}
     */
    public function createSnapTransaction(Tamu $tamu): array
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Midtrans belum dikonfigurasi (MIDTRANS_SERVER_KEY kosong).');
        }

        $tamu->loadMissing('event');
        $event = $tamu->event;
        $serverKey = (string) config('services.midtrans.server_key');
        $orderId = $this->makeOrderId($tamu);

        $grossAmount = (int) round((float) $event->price * (int) $tamu->quantity);

        $payload = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $grossAmount,
            ],
            'customer_details' => [
                'first_name' => $tamu->name,
                'email' => $tamu->email,
                'phone' => $tamu->phone,
            ],
            'item_details' => [[
                'id' => 'EVT-'.$event->id.'-'.$tamu->ticket_type,
                'price' => (int) round((float) $event->price),
                'quantity' => (int) $tamu->quantity,
                'name' => $event->title.' ('.ucfirst($tamu->ticket_type).')',
            ]],
        ];

        $finishUrl = config('services.midtrans.finish_url');
        if (is_string($finishUrl) && $finishUrl !== '') {
            $finish = $finishUrl;
            if (str_contains($finishUrl, '{qr_token}')) {
                $finish = str_replace('{qr_token}', $tamu->qr_token, $finishUrl);
            } else {
                $finish = rtrim($finishUrl, '/').'/'.$tamu->qr_token;
            }
            $payload['callbacks'] = [
                'finish' => $finish,
            ];
        }

        $notificationUrl = config('services.midtrans.notification_url');
        if (is_string($notificationUrl) && $notificationUrl !== '') {
            // Midtrans Snap mengizinkan override URL notifikasi per transaksi pada beberapa
            // versi API; disimpan juga sebagai referensi. URL utama tetap di dashboard.
            $payload['notification_url'] = $notificationUrl;
        }

        $response = $this->client()->post('/snap/v1/transactions', $payload);

        if ($response->failed()) {
            throw new RuntimeException('Midtrans gagal membuat transaksi (HTTP '.$response->status().'): '.$response->body());
        }

        $token = $response->json('token');
        $redirectUrl = $response->json('redirect_url');

        if (! is_string($token) || $token === '' || ! is_string($redirectUrl) || $redirectUrl === '') {
            throw new RuntimeException('Respons Midtrans tidak lengkap (token/redirect_url kosong).');
        }

        return [
            'order_id' => $orderId,
            'token' => $token,
            'redirect_url' => $redirectUrl,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function getTransactionStatus(string $orderId): array
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Midtrans belum dikonfigurasi.');
        }

        $response = $this->client(true)->get('/v2/'.$orderId.'/status');

        if ($response->failed()) {
            throw new RuntimeException('Midtrans gagal mengambil status (HTTP '.$response->status().').');
        }

        return $response->json() ?: [];
    }

    public function verifySignature(array $payload): bool
    {
        $serverKey = (string) config('services.midtrans.server_key');
        if ($serverKey === '') {
            return false;
        }

        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');

        if ($orderId === '' || $statusCode === '' || $grossAmount === '' || $signatureKey === '') {
            return false;
        }

        $expected = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        return hash_equals($expected, $signatureKey);
    }

    /**
     * Mapping status Midtrans ke status pembayaran internal.
     */
    public function mapPaymentStatus(array $payload): string
    {
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = (string) ($payload['fraud_status'] ?? '');

        return match (true) {
            in_array($transactionStatus, ['capture', 'settlement'], true)
                && ($fraudStatus === '' || $fraudStatus === 'accept') => Tamu::PAYMENT_PAID,
            $transactionStatus === 'pending' => Tamu::PAYMENT_PENDING,
            $transactionStatus === 'challenge' => Tamu::PAYMENT_PENDING,
            in_array($transactionStatus, ['deny', 'cancel', 'expire', 'failure'], true) => Tamu::PAYMENT_FAILED,
            in_array($transactionStatus, ['refund', 'partial_refund', 'chargeback'], true) => Tamu::PAYMENT_REFUNDED,
            default => Tamu::PAYMENT_PENDING,
        };
    }

    private function makeOrderId(Tamu $tamu): string
    {
        if (is_string($tamu->payment_order_id) && $tamu->payment_order_id !== '') {
            return $tamu->payment_order_id;
        }

        return 'EVT'.$tamu->id.'-'.strtoupper(bin2hex(random_bytes(4)));
    }

    private function client(bool $api = false): PendingRequest
    {
        $serverKey = (string) config('services.midtrans.server_key');

        return Http::baseUrl($api ? $this->apiBaseUrl() : $this->snapBaseUrl())
            ->withBasicAuth($serverKey, '')
            ->timeout((int) config('services.java.timeout', 15))
            ->acceptJson()
            ->asJson();
    }
}