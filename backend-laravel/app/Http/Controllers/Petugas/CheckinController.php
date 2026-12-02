<?php

namespace App\Http\Controllers\Petugas;

use App\Http\Controllers\Controller;
use App\Http\Requests\CheckinRequest;
use App\Http\Resources\TamuResource;
use App\Models\Tamu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CheckinController extends Controller
{
    public function store(CheckinRequest $request): JsonResponse
    {
        $data = $request->validated();

        $result = DB::transaction(function () use ($data, $request) {
            $input = trim((string) $data['qr_token']);
            $token = $input;

            // Jika QR berisi URL tiket, ambil segmen token-nya.
            if (preg_match('~/ticket/([^/?#]+)~', $input, $matches) === 1) {
                $token = $matches[1];
            } elseif (filter_var($input, FILTER_VALIDATE_URL)) {
                $path = parse_url($input, PHP_URL_PATH) ?: '';
                $token = basename(rtrim($path, '/')) ?: $input;
            }

            $tamu = Tamu::query()
                ->with('event')
                ->where(function ($query) use ($input, $token) {
                    $query->where('qr_token', $token)
                        ->orWhere('qr_token', $input)
                        ->orWhere('ticket_code', $input)
                        ->orWhere('ticket_code', $token);
                })
                ->lockForUpdate()
                ->first();

            if (! $tamu) {
                return [
                    'status' => 404,
                    'payload' => [
                        'success' => false,
                        'code' => 'TICKET_NOT_FOUND',
                        'message' => 'QR Code / kode tiket tidak valid. Tiket tidak ditemukan.',
                    ],
                ];
            }

            // Petugas boleh melakukan check-in untuk event apa pun (tidak dibatasi
            // pada event yang ditugaskan), agar scan tidak gagal di lapangan.
            // Pembatasan per-event tetap tercermin di statistik.

            if ($tamu->status === Tamu::STATUS_HADIR) {
                return [
                    'status' => 409,
                    'payload' => [
                        'success' => false,
                        'code' => 'ALREADY_CHECKED_IN',
                        'message' => 'Tamu sudah check-in.',
                        'data' => [
                            'name' => $tamu->name,
                            'ticket_code' => $tamu->ticket_code,
                            'event_name' => $tamu->event->title,
                            'checked_in_at' => $tamu->checked_in_at?->toIso8601String(),
                            'checked_in_at_label' => $tamu->checked_in_at?->locale('id')->translatedFormat('d M Y, H:i').' WIB',
                        ],
                    ],
                ];
            }

            $tamu->update([
                'status' => Tamu::STATUS_HADIR,
                'checked_in_at' => now(),
                'checked_in_by' => $request->user()->id,
            ]);

            return [
                'status' => 200,
                'payload' => [
                    'success' => true,
                    'code' => 'CHECKIN_SUCCESS',
                    'message' => 'Check-in berhasil. Selamat menikmati acara!',
                    'data' => array_merge((new TamuResource($tamu->fresh('event')))->resolve(), [
                        'event_name' => $tamu->event->title,
                    ]),
                ],
            ];
        });

        return response()->json($result['payload'], $result['status']);
    }

    public function stats(Request $request): JsonResponse
    {
        $assignedEventId = $request->user()->assigned_event_id;

        $base = Tamu::query()->when($assignedEventId, fn ($q) => $q->where('event_id', $assignedEventId));
        $todayCheckins = (clone $base)->whereDate('checked_in_at', today());
        $byMe = (clone $base)
            ->where('checked_in_by', $request->user()->id)
            ->whereDate('checked_in_at', today());

        return response()->json([
            'success' => true,
            'data' => [
                'checkin_hari_ini' => (clone $todayCheckins)->count(),
                'checkin_oleh_saya' => (clone $byMe)->count(),
                'total_tamu' => (clone $base)->count(),
                'petugas' => $request->user()->name,
                'assigned_event_id' => $assignedEventId,
            ],
        ]);
    }
}
