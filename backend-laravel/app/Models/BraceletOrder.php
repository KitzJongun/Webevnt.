<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class BraceletOrder extends Model
{
    public const MATERIAL_KAIN = 'kain';

    public const MATERIAL_KERTAS = 'kertas';

    public const STATUS_PENDING = 'pending';

    public const STATUS_SELESAI = 'selesai';

    public const PRICE_PER_UNIT = 3000;

    protected $fillable = [
        'order_code',
        'user_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'quantity',
        'material',
        'with_qr',
        'price_per_unit',
        'total_price',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'with_qr' => 'boolean',
            'price_per_unit' => 'integer',
            'total_price' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (BraceletOrder $order) {
            $order->order_code ??= self::generateOrderCode();
            $order->price_per_unit = self::PRICE_PER_UNIT;
            $order->total_price = $order->quantity * $order->price_per_unit;
        });

        static::saving(function (BraceletOrder $order) {
            if ($order->isDirty(['quantity', 'price_per_unit']) || ! $order->total_price) {
                $order->total_price = $order->quantity * $order->price_per_unit;
            }
        });
    }

    public function user(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function generateOrderCode(): string
    {
        do {
            $code = 'KZ-'.strtoupper(Str::random(6));
        } while (self::query()->where('order_code', $code)->exists());

        return $code;
    }

    public function getMaterialLabelAttribute(): string
    {
        return $this->material === self::MATERIAL_KERTAS ? 'Kertas' : 'Kain';
    }

    public function getQrLabelAttribute(): string
    {
        return $this->with_qr ? 'Dengan QR' : 'Tanpa QR';
    }

    public function getStatusLabelAttribute(): string
    {
        return $this->status === self::STATUS_SELESAI ? 'Selesai' : 'Pending';
    }
}
