<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Throwable;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $database = 'down';
        try {
            DB::select('select 1');
            $database = 'up';
        } catch (Throwable) {
            // Status database sudah diwakili oleh nilai "down".
        }

        $java = 'down';
        $javaUrl = rtrim((string) config('services.java.base_url'), '/');

        try {
            $response = Http::timeout(3)
                ->acceptJson()
                ->get($javaUrl.'/health');

            if ($response->successful()) {
                $java = 'up';
            }
        } catch (Throwable) {
            // Health check tidak boleh membanjiri log saat service sedang mati.
        }

        $ok = $database === 'up' && $java === 'up';

        return response()->json([
            'success' => $ok,
            'ok' => $ok,
            'services' => [
                'database' => $database,
                'java' => $java,
            ],
            'checked_at' => now()->toIso8601String(),
        ], $database === 'up' ? 200 : 503);
    }
}
