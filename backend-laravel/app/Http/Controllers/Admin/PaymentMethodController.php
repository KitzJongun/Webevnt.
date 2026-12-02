<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PaymentMethod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentMethodController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['success' => true, 'data' => PaymentMethod::orderBy('name')->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:30', 'unique:payment_methods,code'],
            'name' => ['required', 'string', 'max:60'],
            'instructions' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);
        $pm = PaymentMethod::create($data);
        return response()->json(['success' => true, 'message' => 'Metode pembayaran ditambahkan.', 'data' => $pm], 201);
    }

    public function update(Request $request, PaymentMethod $paymentMethod): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:30', 'unique:payment_methods,code,'.$paymentMethod->id],
            'name' => ['required', 'string', 'max:60'],
            'instructions' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);
        $paymentMethod->update($data);
        return response()->json(['success' => true, 'message' => 'Metode pembayaran diperbarui.', 'data' => $paymentMethod]);
    }

    public function destroy(PaymentMethod $paymentMethod): JsonResponse
    {
        $paymentMethod->delete();
        return response()->json(['success' => true, 'message' => 'Metode pembayaran dihapus.']);
    }
}