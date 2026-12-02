<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\TamuResource;
use App\Models\Event;
use App\Models\Tamu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function revenue(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
        ]);
        $query = Tamu::query()->when($filters['event_id'] ?? null, fn ($q, int $id) => $q->where('event_id', $id));
        $byEvent = (clone $query)
            ->selectRaw('event_id, COUNT(*) as total_tiket, SUM(quantity) as total_qty, SUM(CASE WHEN payment_status="paid" THEN 1 ELSE 0 END) as paid')
            ->groupBy('event_id')
            ->with('event:id,title')
            ->get();
        $totalRevenue = (clone $query)->where('payment_status', 'paid')->sum('quantity');
        return response()->json([
            'success' => true,
            'data' => [
                'total_paid_tickets' => (int) $totalRevenue,
                'by_event' => $byEvent,
            ],
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
        ]);

        $query = Tamu::query()
            ->when($filters['event_id'] ?? null, fn ($query, int $eventId) => $query->where('event_id', $eventId));

        $totalTamu = (clone $query)->count();
        $hadir = (clone $query)->where('status', Tamu::STATUS_HADIR)->count();
        $belumHadir = (clone $query)->where('status', Tamu::STATUS_BELUM_HADIR)->count();
        $emailTerkirim = (clone $query)->whereNotNull('email_sent_at')->count();
        $checkinHariIni = (clone $query)->whereDate('checked_in_at', today())->count();

        $recent = (clone $query)
            ->with('event')
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total_tamu' => $totalTamu,
                    'hadir' => $hadir,
                    'belum_hadir' => $belumHadir,
                    'email_terkirim' => $emailTerkirim,
                    'total_event' => Event::query()->count(),
                    'checkin_hari_ini' => $checkinHariIni,
                    'persentase_hadir' => $totalTamu > 0 ? round(($hadir / $totalTamu) * 100) : 0,
                ],
                'recent_guests' => TamuResource::collection($recent)->resolve(),
                'filter' => [
                    'event_id' => $filters['event_id'] ?? null,
                ],
            ],
        ]);
    }
}
