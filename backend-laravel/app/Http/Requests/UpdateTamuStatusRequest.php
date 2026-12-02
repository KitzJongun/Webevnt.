<?php

namespace App\Http\Requests;

use App\Models\Tamu;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTamuStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPetugas() === true || $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'in:'.Tamu::STATUS_BELUM_HADIR.','.Tamu::STATUS_HADIR],
        ];
    }

    public function messages(): array
    {
        return [
            'status.required' => 'Status kehadiran wajib dipilih.',
            'status.in' => 'Status kehadiran tidak valid.',
        ];
    }
}
