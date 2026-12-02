<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Tamu extends Model
{
    public const STATUS_BELUM_HADIR = 'belum_hadir';

    public const STATUS_HADIR = 'hadir';

    public const PAYMENT_PENDING = 'pending';
    public const PAYMENT_PAID = 'paid';
    public const PAYMENT_FAILED = 'failed';
    public const PAYMENT_REFUNDED = 'refunded';

    public const PAYMENT_REUPLOAD_NOTE = 'Bukti pembayaran tidak valid. Silakan upload ulang bukti pembayaran yang benar.';

    protected $table = 'tamu';

    protected $fillable = [
        'event_id',
        'ticket_code',
        'name',
        'email',
        'kirim_email',
        'phone',
        'qr_token',
        'qr_image',
        'status',
        'ticket_type',
        'quantity',
        'payment_status',
        'payment_method',
        'payment_proof',
        'payment_note',
        'payment_gateway',
        'payment_order_id',
        'snap_token',
        'snap_redirect_url',
        'payment_transaction_id',
        'paid_at',
        'payment_payload',
        'checked_in_at',
        'checked_in_by',
        'email_sent_at',
    ];

    protected $hidden = [
        'qr_image',
    ];

    protected function casts(): array
    {
        return [
            'checked_in_at' => 'datetime',
            'email_sent_at' => 'datetime',
            'paid_at' => 'datetime',
            'quantity' => 'integer',
            'kirim_email' => 'boolean',
            'payment_payload' => 'array',
        ];
    }

    public function getTicketTypeLabelAttribute(): string
    {
        return match ($this->ticket_type) {
            'vip' => 'VIP',
            'vvip' => 'VVIP',
            default => 'Regular',
        };
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function checkedInBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_in_by');
    }

    public function getStatusLabelAttribute(): string
    {
        return $this->status === self::STATUS_HADIR ? 'Hadir' : 'Belum Hadir';
    }

    public function getPaymentStatusLabelAttribute(): string
    {
        if ($this->payment_status === self::PAYMENT_PENDING && $this->payment_proof) {
            return 'Menunggu Verifikasi';
        }

        return match ($this->payment_status) {
            self::PAYMENT_PENDING => 'Menunggu Pembayaran',
            self::PAYMENT_PAID => 'Lunas/Berhasil',
            self::PAYMENT_FAILED => 'Ditolak',
            self::PAYMENT_REFUNDED => 'Refund',
            default => ucfirst((string) $this->payment_status),
        };
    }
}
