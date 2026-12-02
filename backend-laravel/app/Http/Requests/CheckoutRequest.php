<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'event_id' => ['required', 'integer', 'exists:events,id'],
            'ticket_type' => ['nullable', 'in:regular,vip,vvip'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:10'],
            'payment_method' => ['nullable', 'string', 'max:30'],
            // Nama & email diambil dari akun yang login (wajib punya akun).
            'name' => ['nullable', 'string', 'max:120'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['required', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
            'kirim_email' => ['nullable', 'boolean'],
            'request_email' => ['nullable', 'boolean'],
            'email_requested' => ['nullable', 'boolean'],
            'kirim_bukti' => ['nullable', 'boolean'],
            'send_email' => ['nullable', 'boolean'],
            'mau_email' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'event_id.required' => 'Event wajib dipilih.',
            'event_id.exists' => 'Event tidak ditemukan.',
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'phone.required' => 'Nomor HP wajib diisi.',
            'phone.regex' => 'Format nomor HP tidak valid.',
        ];
    }
}
