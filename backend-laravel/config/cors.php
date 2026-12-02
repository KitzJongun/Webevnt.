<?php

$frontendOrigins = array_values(array_filter(array_map(
    'trim',
    explode(',', env('FRONTEND_URL', 'http://localhost:5173,http://127.0.0.1:5173'))
)));

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    // Origin yang terdaftar di FRONTEND_URL (mis. http://192.168.1.10:5173) tetap diizinkan.
    'allowed_origins' => $frontendOrigins,

    // Izinkan akses dari perangkat lain di jaringan lokal (LAN) maupun host mana pun
    // yang dipakai frontend, tanpa harus mendaftarkan IP-nya satu per satu.
    'allowed_origins_patterns' => [
        '#^https?://.+$#',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];