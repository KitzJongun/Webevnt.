<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BraceletOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_code' => $this->order_code,
            'customer_name' => $this->customer_name,
            'customer_email' => $this->customer_email,
            'customer_phone' => $this->customer_phone,
            'user_id' => $this->user_id,
            'quantity' => $this->quantity,
            'material' => $this->material,
            'material_label' => $this->material_label,
            'with_qr' => $this->with_qr,
            'qr_label' => $this->qr_label,
            'price_per_unit' => $this->price_per_unit,
            'total_price' => $this->total_price,
            'status' => $this->status,
            'status_label' => $this->status_label,
            'created_at' => $this->created_at?->toIso8601String(),
            'created_at_label' => $this->created_at
                ? $this->created_at->locale('id')->translatedFormat('d M Y, H:i').' WIB'
                : null,
        ];
    }
}
