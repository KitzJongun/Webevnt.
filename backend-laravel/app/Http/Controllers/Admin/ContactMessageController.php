<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContactMessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in([ContactMessage::STATUS_BARU, ContactMessage::STATUS_SELESAI])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = ContactMessage::query()->latest();

        $query->when($filters['search'] ?? null, function ($query, string $search) {
            $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('ticket_code', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        });

        $query->when(
            $filters['status'] ?? null,
            fn ($query, string $status) => $query->where('status', $status),
        );

        $messages = $query->paginate((int) ($filters['per_page'] ?? 10))->withQueryString();

        return response()->json([
            'success' => true,
            'data' => collect($messages->items())->map(fn (ContactMessage $message) => [
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'phone' => $message->phone,
                'topic' => $message->topic,
                'topic_label' => $message->topic_label,
                'ticket_code' => $message->ticket_code,
                'message' => $message->message,
                'status' => $message->status,
                'status_label' => $message->status_label,
                'created_at_label' => $message->created_at->locale('id')->translatedFormat('d M Y, H:i').' WIB',
            ])->all(),
            'meta' => [
                'current_page' => $messages->currentPage(),
                'last_page' => $messages->lastPage(),
                'per_page' => $messages->perPage(),
                'total' => $messages->total(),
                'from' => $messages->firstItem(),
                'to' => $messages->lastItem(),
            ],
            'stats' => [
                'total' => ContactMessage::query()->count(),
                'baru' => ContactMessage::query()->where('status', ContactMessage::STATUS_BARU)->count(),
                'selesai' => ContactMessage::query()->where('status', ContactMessage::STATUS_SELESAI)->count(),
            ],
        ]);
    }

    public function updateStatus(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in([ContactMessage::STATUS_BARU, ContactMessage::STATUS_SELESAI])],
        ]);

        $contactMessage->update(['status' => $data['status']]);

        return response()->json([
            'success' => true,
            'message' => 'Status pesan diperbarui menjadi '.$contactMessage->status_label.'.',
            'data' => [
                'id' => $contactMessage->id,
                'status' => $contactMessage->status,
                'status_label' => $contactMessage->status_label,
            ],
        ]);
    }
}
