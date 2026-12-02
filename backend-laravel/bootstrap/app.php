<?php

use App\Console\Commands\SendEmailQueue;
use App\Http\Middleware\EnsureUserRole;
use App\Http\Middleware\VerifyWorkerToken;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withCommands([
        SendEmailQueue::class,
    ])
    ->withMiddleware(function (Middleware $middleware): void {
        // Percayai proxy (dev tunnel, reverse proxy, load balancer) agar host/skema
        // asli dari X-Forwarded-* dipakai, sehingga URL gambar/API benar di perangkat lain.
        $middleware->trustProxies(at: '*');

        $middleware->alias([
            'role' => EnsureUserRole::class,
            'worker.token' => VerifyWorkerToken::class,
        ]);

        // API: jangan redirect ke route 'login' (tidak ada) saat unauthenticated;
        // kembalikan 401 JSON agar frontend bisa menangani sesi habis dengan benar.
        $middleware->redirectGuestsTo(function (Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return null;
            }

            return '/login';
        });
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
