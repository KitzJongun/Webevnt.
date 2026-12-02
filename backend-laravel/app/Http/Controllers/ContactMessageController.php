<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;

class ContactMessageController extends Controller
{
    public function store(StoreContactMessageRequest $request): JsonResponse
    {
        $data = $request->validated();

        $contact = ContactMessage::query()->create([
            'name' => trim($data['name']),
            'email' => strtolower(trim($data['email'])),
            'phone' => isset($data['phone']) ? trim($data['phone']) : null,
            'topic' => $data['topic'],
            'ticket_code' => isset($data['ticket_code']) ? strtoupper(trim($data['ticket_code'])) : null,
            'message' => trim($data['message']),
            'status' => ContactMessage::STATUS_BARU,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pesan Anda sudah kami terima. Tim Kitzz akan membalas dalam 1×24 jam kerja.',
            'data' => [
                'id' => $contact->id,
                'topic_label' => $contact->topic_label,
            ],
        ], 201);
    }
}
