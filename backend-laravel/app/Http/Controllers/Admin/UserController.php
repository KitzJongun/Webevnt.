<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', Rule::in([User::ROLE_ADMIN, User::ROLE_PETUGAS, User::ROLE_USER])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = User::query()->with('assignedEvent:id,title')->latest();

        $query->when($filters['search'] ?? null, function ($q, string $search) {
            $q->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        });
        $query->when($filters['role'] ?? null, fn ($q, string $role) => $q->where('role', $role));

        $users = $query->paginate((int) ($filters['per_page'] ?? 15))->withQueryString();

        $data = collect($users->items())->map(fn (User $u) => $this->toArray($u))->values();

        return response()->json([
            'success' => true,
            'data' => $data,
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ],
        ]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'role' => ['sometimes', 'required', Rule::in([User::ROLE_ADMIN, User::ROLE_PETUGAS, User::ROLE_USER])],
            'assigned_event_id' => ['sometimes', 'nullable', 'integer', 'exists:events,id'],
        ]);

        $before = ['role' => $user->role, 'assigned_event_id' => $user->assigned_event_id];

        if (array_key_exists('role', $data)) {
            // cegah admin mengunci dirinya sendiri
            if ($request->user()->id === $user->id && $data['role'] !== User::ROLE_ADMIN) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda tidak dapat mengubah peran akun admin Anda sendiri.',
                ], 422);
            }
            $user->role = $data['role'];
            if ($user->role !== User::ROLE_PETUGAS) {
                $user->assigned_event_id = null;
            }
        }

        if (array_key_exists('assigned_event_id', $data)) {
            $user->assigned_event_id = $user->role === User::ROLE_PETUGAS ? ($data['assigned_event_id'] ?: null) : null;
        }

        $user->save();

        AuditLog::record($request->user(), 'user.updated', $user, [
            'before' => $before,
            'after' => ['role' => $user->role, 'assigned_event_id' => $user->assigned_event_id],
        ], $request->ip());

        return response()->json([
            'success' => true,
            'message' => 'Pengguna berhasil diperbarui.',
            'data' => $this->toArray($user->fresh('assignedEvent')),
        ]);
    }

    /** @return array<string, mixed> */
    private function toArray(User $u): array
    {
        return [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'password' => $u->password,
            'phone' => $u->phone,
            'role' => $u->role,
            'role_label' => $u->roleLabel(),
            'assigned_event_id' => $u->assigned_event_id,
            'assigned_event' => $u->relationLoaded('assignedEvent') && $u->assignedEvent ? [
                'id' => $u->assignedEvent->id,
                'title' => $u->assignedEvent->title,
            ] : null,
            'created_at' => $u->created_at?->toIso8601String(),
        ];
    }
}
