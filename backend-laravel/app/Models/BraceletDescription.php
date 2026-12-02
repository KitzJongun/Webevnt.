<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BraceletDescription extends Model
{
    protected $fillable = [
        'description',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }
}
