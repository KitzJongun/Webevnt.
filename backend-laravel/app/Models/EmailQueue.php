<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmailQueue extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_TERKIRIM = 'terkirim';

    public const STATUS_GAGAL = 'gagal';

    protected $table = 'email_queue';

    // Tabel hanya punya created_at (diisi manual) dan sent_at, tanpa updated_at.
    public $timestamps = false;

    protected $fillable = [
        'email',
        'nama',
        'kode_transaksi',
        'file_bukti',
        'status',
        'error',
        'attempts',
        'created_at',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'attempts' => 'integer',
            'created_at' => 'datetime',
            'sent_at' => 'datetime',
        ];
    }

    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            self::STATUS_TERKIRIM => 'Terkirim',
            self::STATUS_GAGAL => 'Gagal',
            default => 'Menunggu',
        };
    }

    public function getUrlBuktiAttribute(): ?string
    {
        if (! is_string($this->file_bukti) || $this->file_bukti === '') {
            return null;
        }

        return url($this->file_bukti);
    }

    public function tamu(): BelongsTo
    {
        return $this->belongsTo(Tamu::class, 'kode_transaksi', 'ticket_code');
    }
}
