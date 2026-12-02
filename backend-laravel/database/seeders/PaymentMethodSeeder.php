<?php

namespace Database\Seeders;

use App\Models\PaymentMethod;
use Illuminate\Database\Seeder;

class PaymentMethodSeeder extends Seeder
{
    public function run(): void
    {
        $methods = [
            ['code' => 'transfer', 'name' => 'Transfer Bank', 'instructions' => 'Transfer ke rekening BCA 1234567890 a.n. Texora'],
            ['code' => 'qris', 'name' => 'QRIS', 'instructions' => 'Scan kode QRIS yang tersedia.'],
            ['code' => 'dana', 'name' => 'DANA', 'instructions' => 'Kirim ke 081234567890 (DANA).'],
            ['code' => 'ovo', 'name' => 'OVO', 'instructions' => 'Kirim ke 081234567890 (OVO).'],
            ['code' => 'gopay', 'name' => 'GoPay', 'instructions' => 'Kirim ke 081234567890 (GoPay).'],
        ];
        foreach ($methods as $m) {
            PaymentMethod::updateOrCreate(['code' => $m['code']], $m + ['is_active' => true]);
        }
    }
}