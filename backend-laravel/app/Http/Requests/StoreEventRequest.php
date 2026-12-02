<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'description' => ['required', 'string', 'max:5000'],
            'category' => ['required', 'string', 'max:50'],
            'location' => ['required', 'string', 'max:180'],
            'venue' => ['nullable', 'string', 'max:180'],
            'organizer' => ['required', 'string', 'max:120'],
            'event_date' => ['required', 'date'],
            'price' => ['required', 'numeric', 'min:0', 'max:999999999'],
            'quota' => ['required', 'integer', 'min:1', 'max:100000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096', 'required_without:image_url'],
            'image_url' => ['nullable', 'string', 'max:2048', 'required_without:image'],
            'is_featured' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul event wajib diisi.',
            'description.required' => 'Deskripsi event wajib diisi.',
            'category.required' => 'Kategori wajib diisi.',
            'location.required' => 'Kota penyelenggaraan wajib dipilih.',
            'location.max' => 'Nama kota maksimal 180 karakter.',
            'venue.max' => 'Nama lokasi maksimal 180 karakter.',
            'organizer.required' => 'Penyelenggara wajib diisi.',
            'event_date.required' => 'Tanggal event wajib diisi.',
            'event_date.date' => 'Format tanggal event tidak valid.',
            'price.required' => 'Harga tiket wajib diisi.',
            'price.numeric' => 'Harga tiket harus berupa angka.',
            'quota.required' => 'Kuota wajib diisi.',
            'quota.min' => 'Kuota minimal 1 tiket.',
            'image.image' => 'File gambar event harus berupa gambar.',
            'image.uploaded' => 'Gambar gagal diunggah. Kemungkinan ukurannya melebihi batas server (upload_max_filesize) atau folder temp PHP tidak bisa ditulis.',
            'image.mimes' => 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
            'image.max' => 'Ukuran gambar maksimal 4 MB.',
            'image.required_without' => 'Upload file gambar atau isi URL gambar event.',
            'image_url.required_without' => 'Upload file gambar atau isi URL gambar event.',
        ];
    }
}
