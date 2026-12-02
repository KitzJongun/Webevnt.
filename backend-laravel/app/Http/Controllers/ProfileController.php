<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\TamuResource;
use App\Models\Tamu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'user' => $request->user()->profilePayload(),
            ],
        ]);
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $data = $request->validated();
        $user = $request->user();

        $user->name = $data['name'];
        $user->phone = $data['phone'] ?? null;

        if ($request->hasFile('avatar')) {
            $newPath = $request->file('avatar')->store('avatars', 'public');

            if ($user->avatar_path) {
                Storage::disk('public')->delete($user->avatar_path);
            }

            $user->avatar_path = $newPath;
        }

        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diperbarui.',
            'data' => [
                'user' => $user->fresh()->profilePayload(),
            ],
        ]);
    }

    public function tickets(Request $request): JsonResponse
    {
        $user = $request->user();

        $tickets = Tamu::query()
            ->with('event')
            ->whereRaw('LOWER(email) = ?', [strtolower((string) $user->email)])
            ->latest()
            ->get();

        $data = $tickets->map(function (Tamu $tamu) {
            $item = (new TamuResource($tamu))->resolve();
            $item['qr_token'] = $tamu->qr_token;
            $item['created_at_label'] = $tamu->created_at
                ? $tamu->created_at->locale('id')->translatedFormat('d M Y, H:i').' WIB'
                : null;

            return $item;
        })->values();

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }
}
