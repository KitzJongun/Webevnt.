<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $sold = (int) ($this->sold_count ?? $this->tamu()->sum('quantity'));
        $remaining = max($this->quota - $sold, 0);

        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'category' => $this->category,
            'location' => $this->location,
            'venue' => $this->venue,
            'location_label' => $this->venue ? "{$this->venue}, {$this->location}" : $this->location,
            'organizer' => $this->organizer,
            'event_date' => $this->event_date->toIso8601String(),
            'event_date_label' => $this->event_date->locale('id')->translatedFormat('d M Y').' • '.$this->event_date->format('H:i').' WIB',
            'date_only_label' => $this->event_date->locale('id')->translatedFormat('d M Y'),
            'time_label' => $this->event_date->format('H:i').' WIB',
            'price' => (float) $this->price,
            'price_label' => $this->price > 0 ? 'Rp '.number_format((float) $this->price, 0, ',', '.') : 'Gratis',
            'quota' => (int) $this->quota,
            'sold_count' => $sold,
            'remaining_seats' => $remaining,
            'image_url' => \App\Http\Controllers\Controller::normalizeStorageUrl($this->image_url),
            'is_featured' => (bool) $this->is_featured,
            'is_sold_out' => $remaining <= 0,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
