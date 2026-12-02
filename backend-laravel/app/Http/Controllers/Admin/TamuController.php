<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTamuRequest;
use App\Http\Resources\TamuResource;
use App\Models\Event;
use App\Models\Tamu;
use App\Services\BuktiEmailQueueService;
use App\Services\JavaService;
use App\Services\TicketQrService;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class TamuController extends Controller
{
    public function __construct(
        private readonly TicketService $ticketService,
        private readonly TicketQrService $ticketQrService,
        private readonly JavaService $javaService,
        private readonly BuktiEmailQueueService $emailQueue,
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

        $query = Tamu::query()->with('event')->latest();

        $query->when($filters['search'] ?? null, function ($query, string $search) {
            $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('ticket_code', 'like', "%{$search}%");
            });
        });

        $query->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status));
        $query->when($filters['event_id'] ?? null, fn ($query, int $eventId) => $query->where('event_id', $eventId));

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

    public function store(StoreTamuRequest $request): JsonResponse
    {
        $data = $request->validated();
        $event = Event::query()->findOrFail($data['event_id']);

        $tamu = $this->ticketService->create($event, $data);
        $qrImage = $this->ticketQrService->ensureQr($tamu);
        $tamu->load('event');

        if ((bool) ($tamu->kirim_email ?? true)) {
            try {
                $this->emailQueue->kirimBuktiUntuk($tamu);
            } catch (\Throwable $exception) {
                report($exception);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Tamu berhasil ditambahkan.',
            'data' => array_merge((new TamuResource($tamu))->resolve(), [
                'qr_image' => $qrImage,
                'qr_available' => $qrImage !== null,
            ]),
        ], 201);
    }

    public function qr(Tamu $tamu): JsonResponse
    {
        try {
            $qrImage = $this->ticketQrService->ensureQr($tamu, true);
        } catch (Throwable $exception) {
            return response()->json([
                'success' => false,
                'message' => 'QR Code tidak dapat dibuat. Pastikan Java Service berjalan di port 8081.',
                'error' => app()->isLocal() ? $exception->getMessage() : null,
            ], 502);
        }

        $tamu->loadMissing('event');

        return response()->json([
            'success' => true,
            'data' => [
                'name' => $tamu->name,
                'ticket_code' => $tamu->ticket_code,
                'event_name' => $tamu->event->title,
                'qr_image' => $qrImage,
                'qr_content' => $tamu->qr_token,
            ],
        ]);
    }

    public function export(Request $request)
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:belum_hadir,hadir'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
        ]);

        $query = Tamu::query()->with('event')->latest();

        $query->when($filters['search'] ?? null, function ($query, string $search) {
            $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('ticket_code', 'like', "%{$search}%");
            });
        });

        $query->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status));
        $query->when($filters['event_id'] ?? null, fn ($query, int $eventId) => $query->where('event_id', $eventId));

        $filename = 'daftar-tamu-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($query) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['ID', 'Nama', 'Email', 'No HP', 'Event', 'Kode Tiket', 'Status', 'Email Terkirim', 'Check-in']);

            $query->chunk(200, function ($rows) use ($handle) {
                foreach ($rows as $tamu) {
                    fputcsv($handle, [
                        $tamu->id,
                        $tamu->name,
                        $tamu->email,
                        $tamu->phone,
                        $tamu->event?->title,
                        $tamu->ticket_code,
                        $tamu->status,
                        $tamu->email_sent_at?->toIso8601String(),
                        $tamu->checked_in_at?->toIso8601String(),
                    ]);
                }
            });

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function sendEmail(Tamu $tamu): JsonResponse
    {
        try {
            $result = $this->javaService->sendTicketEmail($tamu);
        } catch (Throwable $exception) {
            return response()->json([
                'success' => false,
                'message' => 'Email gagal dikirim. Pastikan Java Service berjalan di port 8081.',
                'error' => app()->isLocal() ? $exception->getMessage() : null,
            ], 502);
        }

        $attributes = ['email_sent_at' => now()];

        if (is_string($result['qrImageBase64'] ?? null) && $result['qrImageBase64'] !== '') {
            $attributes['qr_image'] = $result['qrImageBase64'];
        }

        $tamu->update($attributes);

        return response()->json([
            'success' => true,
            'message' => 'Simulasi email berhasil dikirim ke '.$tamu->email.'.',
            'data' => [
                'email_sent_at' => $tamu->email_sent_at?->toIso8601String(),
                'email_sent_at_label' => $tamu->email_sent_at?->locale('id')->translatedFormat('d M Y, H:i').' WIB',
                'preview_file' => $result['previewFile'] ?? null,
            ],
        ]);
    }

    public function updateKirimEmail(Request $request, Tamu $tamu): JsonResponse
    {
        $data = $request->validate([
            'kirim_email' => ['required', 'boolean'],
        ]);

        $tamu->update(['kirim_email' => (bool) $data['kirim_email']]);

        if (class_exists(\App\Models\AuditLog::class)) {
            \App\Models\AuditLog::record($request->user(), 'tamu.kirim_email_updated', $tamu, [
                'kirim_email' => $tamu->kirim_email,
            ], $request->ip());
        }

        return response()->json([
            'success' => true,
            'message' => $tamu->kirim_email
                ? 'Bukti transaksi akan dikirim ke email pemesan.'
                : 'Pengiriman bukti transaksi ke email dimatikan.',
            'data' => (new \App\Http\Resources\TamuResource($tamu->fresh('event')))->resolve(),
        ]);
    }

    public function updatePayment(Request $request, Tamu $tamu): JsonResponse
    {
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

        if (class_exists(\App\Models\AuditLog::class)) {
            \App\Models\AuditLog::record($request->user(), 'tamu.payment_updated', $tamu, [
                'payment_status' => $tamu->payment_status,
            ], $request->ip());
        }

        $tamu->refresh()->load('event');

        $message = 'Status pembayaran tiket diperbarui.';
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
}
