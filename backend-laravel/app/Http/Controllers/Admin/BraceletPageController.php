<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BraceletDescription;
use App\Models\BraceletSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BraceletPageController extends Controller
{
    public function show(): JsonResponse
    {
        $setting = BraceletSetting::singleton();
        $descriptions = BraceletDescription::query()->orderBy('sort_order')->orderBy('id')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'setting' => $this->settingArray($setting),
                'descriptions' => $descriptions->map(fn (BraceletDescription $d) => $this->descriptionArray($d)),
            ],
        ]);
    }

    public function updateImage(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ], [
            'image.required' => 'Pilih file foto gelang.',
            'image.image' => 'File foto gelang harus berupa gambar.',
            'image.uploaded' => 'Foto gagal diunggah. Periksa ukuran file atau konfigurasi server.',
            'image.mimes' => 'Format foto harus JPG, JPEG, PNG, atau WEBP.',
            'image.max' => 'Ukuran foto maksimal 4 MB.',
        ]);

        $setting = BraceletSetting::singleton();
        $newUrl = $this->storeImage($request);

        if ($newUrl) {
            $this->deleteStoredImage($setting->image_url);
            $setting->image_url = $newUrl;
            $setting->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Foto gelang berhasil diperbarui.',
            'data' => ['setting' => $this->settingArray($setting->fresh())],
        ]);
    }

    public function destroyImage(): JsonResponse
    {
        $setting = BraceletSetting::singleton();
        $this->deleteStoredImage($setting->image_url);
        $setting->image_url = null;
        $setting->save();

        return response()->json([
            'success' => true,
            'message' => 'Foto gelang berhasil dihapus.',
            'data' => ['setting' => $this->settingArray($setting->fresh())],
        ]);
    }

    public function storeDescription(Request $request): JsonResponse
    {
        $data = $request->validate([
            'description' => ['required', 'string', 'max:2000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:10000'],
        ], [
            'description.required' => 'Deskripsi wajib diisi.',
        ]);

        $maxOrder = (int) BraceletDescription::query()->max('sort_order');
        $description = BraceletDescription::query()->create([
            'description' => trim($data['description']),
            'sort_order' => array_key_exists('sort_order', $data) ? (int) $data['sort_order'] : $maxOrder + 1,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Deskripsi gelang berhasil ditambahkan.',
            'data' => $this->descriptionArray($description),
        ], 201);
    }

    public function updateDescription(Request $request, BraceletDescription $braceletDescription): JsonResponse
    {
        $data = $request->validate([
            'description' => ['required', 'string', 'max:2000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:10000'],
        ], [
            'description.required' => 'Deskripsi wajib diisi.',
        ]);

        $braceletDescription->description = trim($data['description']);
        if (array_key_exists('sort_order', $data)) {
            $braceletDescription->sort_order = (int) $data['sort_order'];
        }
        $braceletDescription->save();

        return response()->json([
            'success' => true,
            'message' => 'Deskripsi gelang berhasil diperbarui.',
            'data' => $this->descriptionArray($braceletDescription->fresh()),
        ]);
    }

    public function destroyDescription(BraceletDescription $braceletDescription): JsonResponse
    {
        $braceletDescription->delete();

        return response()->json([
            'success' => true,
            'message' => 'Deskripsi gelang berhasil dihapus.',
        ]);
    }

    /** @return array<string, mixed> */
    private function settingArray(BraceletSetting $setting): array
    {
        return [
            'id' => $setting->id,
            'image_url' => $setting->image_url,
        ];
    }

    /** @return array<string, mixed> */
    private function descriptionArray(BraceletDescription $description): array
    {
        return [
            'id' => $description->id,
            'description' => $description->description,
            'sort_order' => $description->sort_order,
        ];
    }

    private function storeImage(Request $request): ?string
    {
        if (! $request->hasFile('image')) {
            return null;
        }

        $path = $request->file('image')->store('bracelet-page', 'public');

        return rtrim($request->getSchemeAndHttpHost(), '/').'/storage/'.$path;
    }

    private function deleteStoredImage(?string $url): void
    {
        if (! $url) {
            return;
        }

        $marker = '/storage/';
        $position = strpos($url, $marker);

        if ($position === false) {
            return;
        }

        $path = ltrim(substr($url, $position + strlen($marker)), '/');
        Storage::disk('public')->delete($path);
    }
}
