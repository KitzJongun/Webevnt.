<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\BraceletOrderResource;
use App\Models\BraceletOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BraceletOrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:pending,selesai'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = BraceletOrder::query()->latest();

        $query->when($filters['search'] ?? null, function ($query, string $search) {
            $query->where(function ($query) use ($search) {
                $query->where('customer_name', 'like', "%{$search}%")
                    ->orWhere('order_code', 'like', "%{$search}%");
            });
        });

        $query->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status));

        $orders = $query->paginate((int) ($filters['per_page'] ?? 10))->withQueryString();

        return response()->json([
            'success' => true,
            'data' => BraceletOrderResource::collection($orders->items())->resolve(),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
                'from' => $orders->firstItem(),
                'to' => $orders->lastItem(),
            ],
            'stats' => [
                'total_orders' => BraceletOrder::query()->count(),
                'pending_orders' => BraceletOrder::query()->where('status', BraceletOrder::STATUS_PENDING)->count(),
                'completed_orders' => BraceletOrder::query()->where('status', BraceletOrder::STATUS_SELESAI)->count(),
                'total_revenue' => (int) BraceletOrder::query()->sum('total_price'),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules(), $this->messages());

        $order = BraceletOrder::query()->create([
            'customer_name' => trim($data['customer_name']),
            'quantity' => $data['quantity'],
            'material' => $data['material'],
            'with_qr' => (bool) $data['with_qr'],
            'status' => $data['status'] ?? BraceletOrder::STATUS_PENDING,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Pesanan {$order->order_code} berhasil ditambahkan.",
            'data' => (new BraceletOrderResource($order))->resolve(),
        ], 201);
    }

    public function update(Request $request, BraceletOrder $braceletOrder): JsonResponse
    {
        $data = $request->validate($this->rules($braceletOrder), $this->messages());

        $braceletOrder->update([
            'customer_name' => trim($data['customer_name']),
            'quantity' => $data['quantity'],
            'material' => $data['material'],
            'with_qr' => (bool) $data['with_qr'],
            'status' => $data['status'] ?? $braceletOrder->status,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Pesanan {$braceletOrder->order_code} berhasil diperbarui.",
            'data' => (new BraceletOrderResource($braceletOrder))->resolve(),
        ]);
    }

    public function destroy(BraceletOrder $braceletOrder): JsonResponse
    {
        $code = $braceletOrder->order_code;
        $braceletOrder->delete();

        return response()->json([
            'success' => true,
            'message' => "Pesanan {$code} berhasil dihapus.",
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?BraceletOrder $order = null): array
    {
        return [
            'customer_name' => ['required', 'string', 'max:120'],
            'quantity' => ['required', 'integer', 'min:1', 'max:10000'],
            'material' => ['required', 'in:kain,kertas'],
            'with_qr' => ['required', 'boolean'],
            'status' => [$order ? 'sometimes' : 'nullable', Rule::in(['pending', 'selesai'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    private function messages(): array
    {
        return [
            'customer_name.required' => 'Nama pemesan wajib diisi.',
            'customer_name.max' => 'Nama pemesan maksimal 120 karakter.',
            'quantity.required' => 'Jumlah gelang wajib diisi.',
            'quantity.integer' => 'Jumlah gelang harus berupa angka.',
            'quantity.min' => 'Jumlah gelang minimal 1 pcs.',
            'quantity.max' => 'Jumlah gelang maksimal 10.000 pcs.',
            'material.required' => 'Bahan gelang wajib dipilih.',
            'material.in' => 'Bahan gelang harus Kain atau Kertas.',
            'with_qr.required' => 'Pilihan QR Code wajib ditentukan.',
            'with_qr.boolean' => 'Pilihan QR Code tidak valid.',
            'status.in' => 'Status pesanan tidak valid.',
        ];
    }
}
