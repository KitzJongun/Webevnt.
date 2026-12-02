<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ArticleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'region' => $this->region,
            'content' => $this->content,
            'cover_image' => $this->cover_image,
            'status' => $this->status,
            'published_at' => $this->published_at?->toIso8601String(),
            'published_at_label' => $this->published_at?->locale('id')->translatedFormat('d M Y, H:i') ?? $this->created_at?->locale('id')->translatedFormat('d M Y, H:i'),
            'views' => (int) $this->views,
            'category' => $this->whenLoaded('category', fn () => $this->category ? new CategoryResource($this->category) : null),
            'event' => $this->whenLoaded('event', fn () => $this->event ? [
                'id' => $this->event->id,
                'title' => $this->event->title,
                'slug' => $this->event->slug,
            ] : null),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}