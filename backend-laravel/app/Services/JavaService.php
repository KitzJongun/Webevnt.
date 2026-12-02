<?php

namespace App\Services;

use App\Models\Tamu;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class JavaService
{
    public function generateQr(string $content): string
    {
        $response = $this->client(withRetry: true)->post('/api/qr/generate', [
            'content' => $content,
        ]);

        if ($response->failed()) {
            throw new RuntimeException('Java service gagal membuat QR Code (HTTP '.$response->status().').');
        }

        $image = $response->json('imageBase64');

        if (! is_string($image) || $image === '') {
            throw new RuntimeException('Java service tidak mengembalikan gambar QR Code.');
        }

        return $image;
    }

    public function decodeQr(string $imageBase64): string
    {
        $response = $this->client(withRetry: true)->post('/api/qr/decode', [
            'imageBase64' => $imageBase64,
        ]);

        if ($response->failed()) {
            throw new RuntimeException('Java service gagal membaca QR Code (HTTP '.$response->status().').');
        }

        $content = $response->json('content');
        if (! is_string($content) || $content === '') {
            throw new RuntimeException('Java service tidak mengembalikan isi QR Code.');
        }

        return $content;
    }

    /**
     * @return array<string, mixed>
     */
    public function sendTicketEmail(Tamu $tamu): array
    {
        $tamu->loadMissing('event');

        $response = $this->client()->post('/api/email/send', [
            'to' => $tamu->email,
            'name' => $tamu->name,
            'ticketCode' => $tamu->ticket_code,
            'eventName' => $tamu->event->title,
            'eventDate' => $tamu->event->event_date->format('d M Y, H:i').' WIB',
            'location' => $tamu->event->location,
            'qrContent' => $tamu->qr_token,
        ]);

        if ($response->failed()) {
            throw new RuntimeException('Java service gagal mengirim email (HTTP '.$response->status().').');
        }

        return $response->json();
    }

    private function client(bool $withRetry = false): PendingRequest
    {
        $request = Http::baseUrl(rtrim((string) config('services.java.base_url'), '/'))
            ->timeout((int) config('services.java.timeout', 15))
            ->acceptJson()
            ->asJson();

        if ($withRetry) {
            // Ulangi hanya saat koneksi gagal. Respons HTTP biasa tidak diulang
            // agar operasi seperti decode/email tidak dieksekusi berkali-kali.
            $request->retry(
                3,
                250,
                fn ($exception) => $exception instanceof ConnectionException,
                false,
            );
        }

        return $request;
    }
}
