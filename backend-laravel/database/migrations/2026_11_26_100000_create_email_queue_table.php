<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('email_queue', function (Blueprint $table) {
            $table->id();
            $table->string('email', 150);
            $table->string('nama', 150);
            $table->string('kode_transaksi', 50);
            $table->string('file_bukti', 255)->nullable();
            $table->enum('status', ['pending', 'terkirim', 'gagal'])->default('pending');
            $table->text('error')->nullable();
            $table->unsignedInteger('attempts')->default(0);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('sent_at')->nullable();

            $table->index('status');
            $table->index('kode_transaksi');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('email_queue');
    }
};
