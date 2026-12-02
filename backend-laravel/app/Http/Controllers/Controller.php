<?php

namespace App\Http\Controllers;

abstract class Controller
{
    /**
     * Ubah URL gambar yang tersimpan (mis. http://127.0.0.1:8000/storage/...)
     * agar mengikuti host request, sehingga bisa diakses dari perangkat lain/tunnel.
     */
    public static function normalizeStorageUrl(?string $url): ?string
    {
        if (! $url) {
            return null;
        }

        $marker = '/storage/';
        $position = strpos($url, $marker);

        if ($position === false) {
            return $url;
        }

        $path = substr($url, $position);
        $host = request()?->getSchemeAndHttpHost() ?: rtrim((string) config('app.url'), '/');

        return rtrim($host, '/').$path;
    }
}
