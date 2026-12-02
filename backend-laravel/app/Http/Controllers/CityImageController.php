<?php

namespace App\Http\Controllers;

use App\Models\CityImage;
use Illuminate\Http\JsonResponse;

class CityImageController extends Controller
{
    public function index(): JsonResponse
    {
        $cities = CityImage::query()
            ->orderBy('city')
            ->get(['city', 'image_url'])
            ->map(fn (CityImage $cityImage) => [
                'city' => $cityImage->city,
                'image_url' => self::normalizeStorageUrl($cityImage->image_url),
            ]);

        return response()->json([
            'success' => true,
            'data' => $cities,
        ]);
    }
}
