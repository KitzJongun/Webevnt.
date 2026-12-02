<?php

namespace App\Http\Controllers;

use App\Models\BraceletDescription;
use App\Models\BraceletSetting;
use Illuminate\Http\JsonResponse;

class BraceletPageController extends Controller
{
    public function show(): JsonResponse
    {
        $setting = BraceletSetting::singleton();
        $descriptions = BraceletDescription::query()->orderBy('sort_order')->orderBy('id')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'image_url' => self::normalizeStorageUrl($setting->image_url),
                'descriptions' => $descriptions->map(fn (BraceletDescription $d) => [
                    'id' => $d->id,
                    'description' => $d->description,
                    'sort_order' => $d->sort_order,
                ])->values(),
            ],
        ]);
    }
}
