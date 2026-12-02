<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tamu', function (Blueprint $table) {
            $table->string('payment_gateway', 30)->nullable()->after('payment_proof');
            $table->string('payment_order_id', 80)->nullable()->unique()->after('payment_gateway');
            $table->string('snap_token', 255)->nullable()->after('payment_order_id');
            $table->text('snap_redirect_url')->nullable()->after('snap_token');
            $table->string('payment_transaction_id', 80)->nullable()->after('snap_redirect_url');
            $table->timestamp('paid_at')->nullable()->after('payment_transaction_id');
            $table->json('payment_payload')->nullable()->after('paid_at');
        });
    }

    public function down(): void
    {
        Schema::table('tamu', function (Blueprint $table) {
            $table->dropColumn([
                'payment_gateway',
                'payment_order_id',
                'snap_token',
                'snap_redirect_url',
                'payment_transaction_id',
                'paid_at',
                'payment_payload',
            ]);
        });
    }
};