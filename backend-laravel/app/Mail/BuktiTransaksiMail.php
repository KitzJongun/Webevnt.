<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BuktiTransaksiMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<string, string>  $ringkasan
     */
    public function __construct(
        public string $namaPenerima,
        public string $kodeTransaksi,
        public array $ringkasan,
        public string $pathPdf,
        public ?string $qrImage = null,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Bukti Transaksi '.$this->kodeTransaksi.' — '.($this->ringkasan['event'] ?? 'Tiket Event'),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.bukti',
            with: [
                'namaPenerima' => $this->namaPenerima,
                'kodeTransaksi' => $this->kodeTransaksi,
                'ringkasan' => $this->ringkasan,
                'qrImage' => $this->qrImage,
            ],
        );
    }

    /**
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        return [
            Attachment::fromPath($this->pathPdf)
                ->as(basename($this->pathPdf))
                ->withMime('application/pdf'),
        ];
    }
}
