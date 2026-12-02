<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $columns = array_values(array_filter(
            [
                'email_otp_hash',
                'email_otp_expires_at',
                'email_otp_last_sent_at',
                'email_otp_attempts',
            ],
            fn (string $column) => Schema::hasColumn('users', $column),
        ));

        if ($columns === []) {
            return;
        }

        Schema::table('users', function (Blueprint $table) use ($columns) {
            $table->dropColumn($columns);
        });
    }

    public function down(): void
    {
        // Fitur OTP sudah dihapus; kolom tidak dipulihkan saat rollback.
    }
};
