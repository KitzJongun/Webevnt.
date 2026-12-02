<?php

namespace App\Services;

use App\Models\Tamu;
use Throwable;

class TicketQrService
{
    public function __construct(private readonly JavaService $javaService)
    {
    }

    public function ensureQr(Tamu $tamu, bool $throwOnFailure = false): ?string
    {
        if (is_string($tamu->qr_image) && $tamu->qr_image !== '') {
            return $tamu->qr_image;
        }

        try {
            $image = $this->javaService->generateQr($tamu->qr_token);

            $tamu->forceFill(['qr_image' => $image])->save();

            return $image;
        } catch (Throwable $exception) {
            report($exception);

            if ($throwOnFailure) {
                throw $exception;
            }

            return null;
        }
    }
}
