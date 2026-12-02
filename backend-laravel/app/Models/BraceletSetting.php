<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BraceletSetting extends Model
{
    protected $fillable = [
        'image_url',
    ];

    public static function singleton(): self
    {
        return static::query()->firstOrCreate([], ['image_url' => null]);
    }
}
