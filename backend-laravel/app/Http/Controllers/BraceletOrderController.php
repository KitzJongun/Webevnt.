<?php

namespace App\Http\Controllers;

use App\Http\Resources\BraceletOrderResource;
use App\Models\BraceletOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BraceletOrderController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            // Nama pemesan opsional: bila kosong dipakai nama akun yang login.
            'customer_name' => ['nullable', 'string', 'max:120'],
            'quantity' => ['required', 'integer', 'min:1', 'max:10000'],
            'material' => ['required', 'in:kain,kertas'],
            'with_qr' => ['required', 'boolean'],
        ], [
            'customer_name.max' => 'Nama pemesan maksimal 120 karakter.',
            'quantity.required' => 'Jumlah gelang wajib diisi.',
            'quantity.integer' => 'Jumlah gelang harus berupa angka.',
            'quantity.min' => 'Jumlah gelang minimal 1 pcs.',
            'quantity.max' => 'Jumlah gelang maksimal 10.000 pcs.',
            'material.required' => 'Bahan gelang wajib dipilih.',
            'material.in' => 'Bahan gelang harus Kain atau Kertas.',
            'with_qr.required' => 'Pilihan QR Code wajib ditentukan.',
            'with_qr.boolean' => 'Pilihan QR Code tidak valid.',
        ]);

        $user = $request->user();

        $order = BraceletOrder::query()->create([
            'user_id' => $user->id,
            'customer_name' => trim((string) ($data['customer_name'] ?? '')) ?: $user->name,
            'customer_email' => $user->email,
            'customer_phone' => $user->phone,
            'quantity' => $data['quantity'],
            'material' => $data['material'],
            'with_qr' => (bool) $data['with_qr'],
            'status' => BraceletOrder::STATUS_PENDING,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Pesanan {$order->order_code} berhasil dibuat. Tim Kitzz akan menghubungi Anda.",
            'data' => (new BraceletOrderResource($order))->resolve(),
        ], 201);
    }
}
