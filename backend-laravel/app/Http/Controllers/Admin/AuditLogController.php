<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'action' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = AuditLog::query()->with('user:id,name,email,role')->latest();

        $query->when($filters['action'] ?? null, fn ($q, string $action) => $q->where('action', 'like', "%{$action}%"));

        $logs = $query->paginate((int) ($filters['per_page'] ?? 20))->withQueryString();

        $data = collect($logs->items())->map(fn (AuditLog $log) => [
            'id' => $log->id,
            'action' => $log->action,
            'auditable_type' => $log->auditable_type ? class_basename($log->auditable_type) : null,
            'auditable_id' => $log->auditable_id,
            'meta' => $log->meta,
            'ip_address' => $log->ip_address,
            'created_at' => $log->created_at?->toIso8601String(),
            'created_at_label' => $log->created_at?->locale('id')->translatedFormat('d M Y, H:i').' WIB',
            'user' => $log->user ? [
                'id' => $log->user->id,
                'name' => $log->user->name,
                'email' => $log->user->email,
                'role' => $log->user->role,
            ] : null,
        ])->values();

        return response()->json([
            'success' => true,
            'data' => $data,
            'meta' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
            ],
        ]);
    }
}
