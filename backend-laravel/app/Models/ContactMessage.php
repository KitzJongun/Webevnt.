<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    public const STATUS_BARU = 'baru';

    public const STATUS_SELESAI = 'selesai';

    public const TOPICS = [
        'tiket' => 'Tiket & QR',
        'pembayaran' => 'Pembayaran',
        'refund' => 'Refund / Pembatalan',
        'penyelenggara' => 'Kerja Sama Penyelenggara',
        'lainnya' => 'Lainnya',
    ];

    protected $fillable = [
        'name',
        'email',
        'phone',
        'topic',
        'ticket_code',
        'message',
        'status',
    ];

    public function getTopicLabelAttribute(): string
    {
        return self::TOPICS[$this->topic] ?? self::TOPICS['lainnya'];
    }

    public function getStatusLabelAttribute(): string
    {
        return $this->status === self::STATUS_SELESAI ? 'Selesai' : 'Baru';
    }
}
