<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Event extends Model
{
    use SoftDeletes;
    protected $fillable = [
        'title',
        'slug',
        'description',
        'category',
        'location',
        'venue',
        'organizer',
        'event_date',
        'price',
        'quota',
        'image_url',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'event_date' => 'datetime',
            'price' => 'decimal:2',
            'quota' => 'integer',
            'is_featured' => 'boolean',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function tamu(): HasMany
    {
        return $this->hasMany(Tamu::class);
    }

    public function scopeUpcoming(Builder $query): Builder
    {
        return $query->where('event_date', '>=', now()->startOfDay());
    }

    public function getRemainingSeatsAttribute(): int
    {
        $sold = $this->sold_count ?? (int) $this->tamu()->sum('quantity');

        return max($this->quota - $sold, 0);
    }
}
