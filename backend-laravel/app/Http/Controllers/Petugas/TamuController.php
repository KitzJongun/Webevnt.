<?php

namespace App\Http\Controllers\Petugas;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateTamuStatusRequest;
use App\Http\Resources\TamuResource;
use App\Models\Tamu;
use App\Services\BuktiEmailQueueService;
use App\Services\TicketQrService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class TamuController extends Controller
{
    public function __construct(
        private readonly BuktiEmailQueueService $emailQueue,
        private readonly TicketQrService $ticketQrService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:belum_hadir,hadir'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $assignedEventId = $request->user()->assigned_event_id;
        $query = Tamu::query()->with('event')->latest();

        $query->when($assignedEventId, fn ($q) => $q->where('event_id', $assignedEventId));

        $query->when($filters['search'] ?? null, function ($query, string $search) {
            $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('ticket_code', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        });

        $query->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status));
        $effectiveEventId = $assignedEventId ?: ($filters['event_id'] ?? null);
        $query->when($effectiveEventId, fn ($query, int $eventId) => $query->where('event_id', $eventId));

        $tamu = $query->paginate((int) ($filters['per_page'] ?? 10))->withQueryString();

        return response()->json([
            'success' => true,
            'data' => TamuResource::collection($tamu->items())->resolve(),
            'meta' => [
                'current_page' => $tamu->currentPage(),
                'last_page' => $tamu->lastPage(),
                'per_page' => $tamu->perPage(),
                'total' => $tamu->total(),
                'from' => $tamu->firstItem(),
                'to' => $tamu->lastItem(),
            ],
        ]);
    }

    public function updateStatus(UpdateTamuStatusRequest $request, Tamu $tamu): JsonResponse
    {
        $assignedEventId = $request->user()->assigned_event_id;
        if ($assignedEventId && (int) $tamu->event_id !== (int) $assignedEventId) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses untuk tamu pada event ini.',
            ], 403);
        }

        $status = $request->validated('status');

        $attributes = ['status' => $status];

        if ($status === Tamu::STATUS_HADIR) {
            $attributes['checked_in_at'] = $tamu->checked_in_at ?? now();
            $attributes['checked_in_by'] = $tamu->checked_in_by ?? $request->user()->id;
        } else {
            $attributes['checked_in_at'] = null;
            $attributes['checked_in_by'] = null;
        }

        $tamu->update($attributes);

        $tamu->load('event');

        return response()->json([
            'success' => true,
            'message' => $status === Tamu::STATUS_HADIR
                ? 'Status tamu diperbarui menjadi Hadir.'
                : 'Status tamu diperbarui menjadi Belum Hadir.',
            'data' => (new TamuResource($tamu))->resolve(),
        ]);
    }

    public function payments(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'payment_status' => ['nullable', 'in:pending,paid,failed,refunded'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);
        $assignedEventId = $request->user()->assigned_event_id;
        $query = Tamu::query()->with('event')->latest();
        $query->when($assignedEventId, fn ($q) => $q->where('event_id', $assignedEventId));
        $query->when($filters['search'] ?? null, function ($q, string $s) {
            $q->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('ticket_code', 'like', "%{$s}%");
            });
        });
        $query->when($filters['payment_status'] ?? null, fn ($q, string $st) => $q->where('payment_status', $st));
        $rows = $query->paginate((int) ($filters['per_page'] ?? 10))->withQueryString();
        return response()->json([
            'success' => true,
            'data' => TamuResource::collection($rows->items())->resolve(),
            'meta' => [
                'current_page' => $rows->currentPage(),
                'last_page' => $rows->lastPage(),
                'per_page' => $rows->perPage(),
                'total' => $rows->total(),
            ],
        ]);
    }

    public function updatePayment(Request $request, Tamu $tamu): JsonResponse
    {
        $assignedEventId = $request->user()->assigned_event_id;
        if ($assignedEventId && (int) $tamu->event_id !== (int) $assignedEventId) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }
        $data = $request->validate([
            'payment_status' => ['required', 'in:pending,paid,failed,refunded'],
            'payment_note' => ['nullable', 'string', 'max:255'],
        ]);

        $paymentNote = $data['payment_note'] ?? null;

        if ($data['payment_status'] === Tamu::PAYMENT_FAILED && trim((string) $paymentNote) === '') {
            $paymentNote = Tamu::PAYMENT_REUPLOAD_NOTE;
        }

        $attributes = [
            'payment_status' => $data['payment_status'],
            'payment_note' => $paymentNote,
        ];

        if ($data['payment_status'] === Tamu::PAYMENT_PAID && $tamu->paid_at === null) {
            $attributes['paid_at'] = now();
        }

        $tamu->update($attributes);

        $emailSent = null;
        $emailError = null;

        if ($data['payment_status'] === Tamu::PAYMENT_PAID) {
            try {
                $this->ticketQrService->ensureQr($tamu);
            } catch (Throwable $exception) {
                report($exception);
            }

            if ((bool) ($tamu->kirim_email ?? true)) {
                try {
                    $hasilEmail = $this->emailQueue->kirimBuktiUntuk($tamu->fresh('event'));
                    $emailSent = $hasilEmail['terkirim'];
                    $emailError = $hasilEmail['error'];
                } catch (Throwable $exception) {
                    report($exception);
                    $emailSent = false;
                    $emailError = 'Email gagal dikirim.';
                }
            }
        }

        $tamu->refresh()->load('event');

        $message = 'Status pembayaran diperbarui.';
        if ($data['payment_status'] === Tamu::PAYMENT_PAID) {
            if (! (bool) ($tamu->kirim_email ?? true)) {
                $message = 'Pembayaran diverifikasi. Pengiriman email untuk tiket ini dinonaktifkan.';
            } elseif ($emailSent) {
                $message = 'Pembayaran diverifikasi. Bukti transaksi telah dikirim ke email pemesan.';
            } else {
                $message = 'Pembayaran diverifikasi, tetapi email gagal dikirim. Admin dapat mengirim ulang.';
            }
        } elseif ($data['payment_status'] === Tamu::PAYMENT_FAILED) {
            $message = 'Bukti pembayaran ditolak. User diminta mengunggah ulang bukti pembayaran.';
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'email_sent' => $emailSent,
            'email_error' => $emailError,
            'data' => (new TamuResource($tamu))->resolve(),
        ]);
    }

    public function dailyReport(Request $request): JsonResponse
    {
        $assignedEventId = $request->user()->assigned_event_id;
        $base = Tamu::query()->when($assignedEventId, fn ($q) => $q->where('event_id', $assignedEventId));
        $today = (clone $base)->whereDate('created_at', today());
        return response()->json([
            'success' => true,
            'data' => [
                'tanggal' => today()->toDateString(),
                'total_transaksi' => (clone $today)->count(),
                'pending' => (clone $today)->where('payment_status', Tamu::PAYMENT_PENDING)->count(),
                'paid' => (clone $today)->where('payment_status', Tamu::PAYMENT_PAID)->count(),
                'failed' => (clone $today)->where('payment_status', Tamu::PAYMENT_FAILED)->count(),
            ],
        ]);
    }
}
