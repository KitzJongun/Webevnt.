<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Mengamankan endpoint worker email agar hanya bisa dipanggil dengan token rahasia
 * (cron eksternal / Windows Task Scheduler / uptime monitor).
 */
class VerifyWorkerToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = (string) config('bukti_email.worker_token');

        if ($token === '' || $token === 'null') {
            return response()->json([
                'success' => false,
                'message' => 'Token worker belum diset. Isi EMAIL_QUEUE_WORKER_TOKEN di file .env.',
            ], 503);
        }

        $diberikan = (string) $request->header('X-Worker-Token', (string) $request->query('token', ''));

        if ($diberikan === '' || ! hash_equals($token, $diberikan)) {
            return response()->json([
                'success' => false,
                'message' => 'Token worker tidak valid.',
            ], 401);
        }

        return $next($request);
    }
}
