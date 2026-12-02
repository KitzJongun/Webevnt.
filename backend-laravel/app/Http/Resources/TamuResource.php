<?php

namespace App\Http\Resources;

use App\Models\Tamu;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TamuResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'event_id' => $this->event_id,
            'ticket_code' => $this->ticket_code,
            'name' => $this->name,
            'email' => $this->email,
            'kirim_email' => (bool) ($this->kirim_email ?? true),
            'phone' => $this->phone,
            'status' => $this->status,
            'status_label' => $this->status_label,
            'ticket_type' => $this->ticket_type ?? 'regular',
            'ticket_type_label' => $this->ticket_type_label,
            'quantity' => (int) ($this->quantity ?? 1),
            'payment_status' => $this->payment_status ?? 'paid',
            'payment_status_label' => $this->payment_status_label ?? 'Lunas/Berhasil',
            'payment_method' => $this->payment_method,
            'payment_proof' => $this->payment_proof ? \App\Http\Controllers\Controller::normalizeStorageUrl('/storage/'.$this->payment_proof) : null,
            'payment_note' => $this->payment_note,
            'payment_gateway' => $this->payment_gateway,
            'payment_order_id' => $this->payment_order_id,
            'snap_token' => $this->snap_token,
            'snap_redirect_url' => $this->snap_redirect_url,
            'payment_transaction_id' => $this->payment_transaction_id,
            'paid_at' => $this->paid_at?->toIso8601String(),
            'checked_in_at' => $this->checked_in_at?->toIso8601String(),
            'checked_in_at_label' => $this->checked_in_at
                ? $this->checked_in_at->locale('id')->translatedFormat('d M Y, H:i').' WIB'
                : null,
            'email_sent_at' => $this->email_sent_at?->toIso8601String(),
            'email_sent_at_label' => $this->email_sent_at
                ? $this->email_sent_at->locale('id')->translatedFormat('d M Y, H:i').' WIB'
                : null,
            'has_qr' => ($this->payment_status === Tamu::PAYMENT_PAID) && is_string($this->qr_image) && $this->qr_image !== '',
            'created_at' => $this->created_at?->toIso8601String(),
            'event' => new EventResource($this->whenLoaded('event')),
        ];
    }
}
