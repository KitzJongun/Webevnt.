<?php

namespace App\Http\Controllers;

use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:50'],
            'city' => ['nullable', 'string', 'max:180'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0', 'gte:min_price'],
            'featured' => ['nullable', 'boolean'],
            'upcoming' => ['nullable', 'boolean'],
            'sort' => ['nullable', 'in:date_asc,date_desc,price_asc,price_desc,latest'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $query = Event::query()->withSum('tamu as sold_count', 'quantity');

        if ($request->boolean('upcoming', true)) {
            $query->upcoming();
        }

        $this->applyFilters($query, $filters, $request);

        $sort = $filters['sort'] ?? 'date_asc';

        match ($sort) {
            'date_desc' => $query->orderByDesc('event_date'),
            'price_asc' => $query->orderBy('price')->orderBy('event_date'),
            'price_desc' => $query->orderByDesc('price')->orderBy('event_date'),
            'latest' => $query->latest(),
            default => $query->orderBy('event_date'),
        };

        $events = $query->paginate((int) ($filters['per_page'] ?? 12))->withQueryString();

        return response()->json([
            'success' => true,
            'data' => EventResource::collection($events->items())->resolve(),
            'meta' => [
                'current_page' => $events->currentPage(),
                'last_page' => $events->lastPage(),
                'per_page' => $events->perPage(),
                'total' => $events->total(),
                'from' => $events->firstItem(),
                'to' => $events->lastItem(),
            ],
        ]);
    }

    public function categories(Request $request): JsonResponse
    {
        $query = Event::query();

        // Samakan dengan daftar event di Jelajah: default hanya event yang akan datang.
        if ($request->boolean('upcoming', true)) {
            $query->upcoming();
        }

        $categories = $query
            ->select('category')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('category')
            ->orderBy('category')
            ->get()
            ->map(fn (Event $event) => [
                'name' => $event->category,
                'total' => (int) $event->total,
            ]);

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function show(Event $event): JsonResponse
    {
        $event->loadSum('tamu as sold_count', 'quantity');

        return response()->json([
            'success' => true,
            'data' => (new EventResource($event))->resolve(),
        ]);
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    private function applyFilters(Builder $query, array $filters, Request $request): void
    {
        $query->when($filters['search'] ?? null, function (Builder $query, string $search) {
            $query->where(function (Builder $query) use ($search) {
                $query->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhere('venue', 'like', "%{$search}%");
            });
        });

        $query->when($filters['category'] ?? null, fn (Builder $query, string $category) => $query->where('category', $category));

        $query->when($filters['city'] ?? null, function (Builder $query, string $city) {
            // Cocokkan "Jakarta" dengan lokasi lama seperti "Istora Senayan, Jakarta".
            $query->where(function (Builder $query) use ($city) {
                $query->where('location', $city)
                    ->orWhere('location', 'like', "%, {$city}");
            });
        });

        $query->when(isset($filters['min_price']), fn (Builder $query) => $query->where('price', '>=', $filters['min_price']));
        $query->when(isset($filters['max_price']), fn (Builder $query) => $query->where('price', '<=', $filters['max_price']));

        if ($request->has('featured')) {
            $query->where('is_featured', $request->boolean('featured'));
        }
    }
}
