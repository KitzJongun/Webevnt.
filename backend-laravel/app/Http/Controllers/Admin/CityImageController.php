<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CityImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class CityImageController extends Controller
{
    public function index(): JsonResponse
    {
        $cities = CityImage::query()->orderBy('city')->get();

        return response()->json([
            'success' => true,
            'data' => $cities->map(fn (CityImage $cityImage) => $this->toArray($cityImage)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'city' => ['required', 'string', 'max:100', Rule::unique('city_images', 'city')],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ], [
            'city.required' => 'Kota wajib dipilih.',
            'city.unique' => 'Kota ini sudah punya foto. Gunakan tombol ganti foto.',
            'image.required' => 'Pilih file foto kota.',
            'image.image' => 'File foto kota harus berupa gambar.',
            'image.uploaded' => 'Foto gagal diunggah. Kemungkinan ukurannya melebihi batas server atau folder temp PHP tidak bisa ditulis.',
            'image.mimes' => 'Format foto harus JPG, JPEG, PNG, atau WEBP.',
            'image.max' => 'Ukuran foto maksimal 4 MB.',
        ]);

        $cityImage = CityImage::query()->create([
            'city' => $data['city'],
            'image_url' => $this->storeImage($request),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Foto kota {$cityImage->city} berhasil disimpan.",
            'data' => $this->toArray($cityImage),
        ], 201);
    }

    public function update(Request $request, CityImage $cityImage): JsonResponse
    {
        $data = $request->validate([
            'city' => [
                'required',
                'string',
                'max:100',
                Rule::unique('city_images', 'city')->ignore($cityImage->id),
            ],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ], [
            'city.required' => 'Kota wajib dipilih.',
            'city.unique' => 'Kota ini sudah punya foto. Gunakan tombol ganti foto.',
            'image.image' => 'File foto kota harus berupa gambar.',
            'image.uploaded' => 'Foto gagal diunggah. Kemungkinan ukurannya melebihi batas server atau folder temp PHP tidak bisa ditulis.',
            'image.mimes' => 'Format foto harus JPG, JPEG, PNG, atau WEBP.',
            'image.max' => 'Ukuran foto maksimal 4 MB.',
        ]);

        $newImageUrl = $this->storeImage($request);

        if ($newImageUrl) {
            $this->deleteStoredImage($cityImage->image_url);
            $cityImage->image_url = $newImageUrl;
        }

        $cityImage->city = $data['city'];
        $cityImage->save();

        return response()->json([
            'success' => true,
            'message' => "Foto kota {$cityImage->city} berhasil diperbarui.",
            'data' => $this->toArray($cityImage),
        ]);
    }

    public function destroy(CityImage $cityImage): JsonResponse
    {
        $this->deleteStoredImage($cityImage->image_url);
        $city = $cityImage->city;
        $cityImage->delete();

        return response()->json([
            'success' => true,
            'message' => "Foto kota {$city} berhasil dihapus.",
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(CityImage $cityImage): array
    {
        return [
            'id' => $cityImage->id,
            'city' => $cityImage->city,
            'image_url' => $cityImage->image_url,
        ];
    }

    private function storeImage(Request $request): ?string
    {
        if (! $request->hasFile('image')) {
            return null;
        }

        $path = $request->file('image')->store('city-images', 'public');

        // Pakai host request agar URL gambar tetap benar walau APP_URL berbeda.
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
