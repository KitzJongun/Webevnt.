<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tamu', function (Blueprint $table) {
            $table->string('ticket_type', 20)->default('regular')->after('event_id');
            $table->unsignedInteger('quantity')->default(1)->after('ticket_type');
            $table->string('payment_method', 30)->nullable()->after('payment_status');
            $table->string('payment_proof')->nullable()->after('payment_method');
        });
    }

    public function down(): void
    {
        Schema::table('tamu', function (Blueprint $table) {
            $table->dropColumn(['ticket_type', 'quantity', 'payment_method', 'payment_proof']);
        });
    }
};