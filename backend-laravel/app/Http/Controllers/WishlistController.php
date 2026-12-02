<?php

namespace App\Http\Controllers;

use App\Http\Resources\EventResource;
use App\Models\Event;
use App\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $events = Event::query()
            ->whereIn('id', Wishlist::query()->where('user_id', $request->user()->id)->select('event_id'))
            ->withCount('tamu as sold_count')
            ->orderBy('event_date')
            ->get();

        return response()->json([
            'success' => true,
            'data' => EventResource::collection($events)->resolve(),
            'ids' => $events->pluck('id')->values(),
        ]);
    }

    public function toggle(Request $request, Event $event): JsonResponse
    {
        $userId = $request->user()->id;

        $existing = Wishlist::query()
            ->where('user_id', $userId)
            ->where('event_id', $event->id)
            ->first();

        if ($existing) {
            $existing->delete();

            return response()->json([
                'success' => true,
                'wishlisted' => false,
                'message' => 'Event dihapus dari wishlist.',
            ]);
        }

        Wishlist::query()->create([
            'user_id' => $userId,
            'event_id' => $event->id,
        ]);

        return response()->json([
            'success' => true,
            'wishlisted' => true,
            'message' => 'Event ditambahkan ke wishlist.',
        ]);
    }
}
