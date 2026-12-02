<?php

namespace App\Services;

use App\Models\Event;
use App\Models\Tamu;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class TicketService
{
    /**
     * @param  array{name: string, email: string, phone: string}  $data
     */
    public function create(Event $event, array $data): Tamu
    {
        return DB::transaction(function () use ($event, $data) {
            $lockedEvent = Event::query()->lockForUpdate()->findOrFail($event->id);
            $requested = max(1, (int) ($data['quantity'] ?? 1));
            $sold = (int) Tamu::query()->where('event_id', $lockedEvent->id)->sum('quantity');

            if ($sold + $requested > $lockedEvent->quota) {
                throw ValidationException::withMessages([
                    'event_id' => 'Kuota event ini sudah habis.',
                ]);
            }

            return Tamu::query()->create([
                'event_id' => $lockedEvent->id,
                'ticket_code' => $this->uniqueTicketCode(),
                'name' => $data['name'],
                'email' => $data['email'],
                'kirim_email' => (bool) ($data['kirim_email'] ?? true),
                'phone' => $data['phone'],
                'ticket_type' => $data['ticket_type'] ?? 'regular',
                'quantity' => $data['quantity'] ?? 1,
                'payment_method' => $data['payment_method'] ?? null,
                'payment_status' => Tamu::PAYMENT_PENDING,
                'qr_token' => (string) Str::uuid(),
                'status' => Tamu::STATUS_BELUM_HADIR,
            ]);
        });
    }

    private function uniqueTicketCode(): string
    {
        do {
            $code = 'EVT-'.strtoupper(Str::random(8));
        } while (Tamu::query()->where('ticket_code', $code)->exists());

        return $code;
    }
}
