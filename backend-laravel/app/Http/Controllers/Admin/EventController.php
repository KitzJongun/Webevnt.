<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEventRequest;
use App\Http\Requests\UpdateEventRequest;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EventController extends Controller
{
    public function index(): JsonResponse
    {
        $events = Event::query()
            ->withCount('tamu as sold_count')
            ->orderBy('event_date')
            ->get();

        return response()->json([
            'success' => true,
            'data' => EventResource::collection($events)->resolve(),
        ]);
    }

    public function store(StoreEventRequest $request): JsonResponse
    {
        $data = $request->validated();
        unset($data['image']);
        $data['slug'] = $this->uniqueSlug($data['title']);
        $data['is_featured'] = $request->boolean('is_featured');
        $data['image_url'] = $this->storeImage($request) ?? ($data['image_url'] ?? null);

        $event = Event::query()->create($data);
        $event->loadCount('tamu as sold_count');

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil dibuat.',
            'data' => (new EventResource($event))->resolve(),
        ], 201);
    }

    public function update(UpdateEventRequest $request, Event $event): JsonResponse
    {
        $data = $request->validated();
        unset($data['image']);
        $data['is_featured'] = $request->boolean('is_featured');

        $sold = $event->tamu()->count();

        if ((int) $data['quota'] < $sold) {
            return response()->json([
                'success' => false,
                'message' => "Kuota tidak boleh lebih kecil dari tiket yang sudah terjual ({$sold}).",
            ], 422);
        }

        $data['image_url'] = $this->storeImage($request) ?? ($data['image_url'] ?? $event->image_url);

        if ($data['image_url'] !== $event->image_url) {
            $this->deleteStoredImage($event->image_url);
        }

        $event->update($data);
        $event->loadCount('tamu as sold_count');

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil diperbarui.',
            'data' => (new EventResource($event))->resolve(),
        ]);
    }

    public function destroy(Event $event): JsonResponse
    {
        $hasTickets = $event->tamu()->exists();

        if ($hasTickets) {
            return response()->json([
                'success' => false,
                'message' => 'Event tidak dapat dihapus karena sudah memiliki tiket.',
            ], 422);
        }

        if (class_exists(\App\Models\AuditLog::class)) {
            \App\Models\AuditLog::record(request()->user(), 'event.deleted', $event, [
                'had_tickets' => $hasTickets,
            ], request()->ip());
        }

        $event->forceDelete();

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil dihapus.',
        ]);
    }

    private function storeImage(Request $request): ?string
    {
        if (! $request->hasFile('image')) {
            return null;
        }

        $path = $request->file('image')->store('events', 'public');

        // Pakai host request agar URL gambar tetap benar walau APP_URL berbeda.
        return rtrim($request->getSchemeAndHttpHost(), '/').'/storage/'.$path;
    }

    private function deleteStoredImage(?string $url): void
    {
        if (! $url) {
            return;
        }

        $marker = '/storage/';
        $position = strpos($url, $marker);

        if ($position === false) {
            return;
        }

        $path = ltrim(substr($url, $position + strlen($marker)), '/');

        Storage::disk('public')->delete($path);
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'event';
        $slug = $base;
        $counter = 2;

        while (Event::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
