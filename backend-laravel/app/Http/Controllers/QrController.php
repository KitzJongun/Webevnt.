<?php

namespace App\Http\Controllers;

use App\Services\JavaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class QrController extends Controller
{
    public function __construct(private readonly JavaService $javaService)
    {
    }

    public function decode(Request $request): JsonResponse
    {
        $data = $request->validate([
            'image' => ['required', 'string'],
        ]);

        try {
            $content = $this->javaService->decodeQr($data['image']);
        } catch (Throwable $exception) {
            return response()->json([
                'success' => false,
                'message' => 'QR Code tidak dapat dibaca. Pastikan gambar jelas dan Java Service berjalan.',
                'error' => app()->isLocal() ? $exception->getMessage() : null,
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'QR Code berhasil dibaca.',
            'data' => ['content' => $content],
        ]);
    }
}