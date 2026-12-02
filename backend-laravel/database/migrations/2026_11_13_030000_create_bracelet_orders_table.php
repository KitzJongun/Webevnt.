<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bracelet_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_code', 30)->unique();
            $table->string('customer_name', 120);
            $table->unsignedInteger('quantity');
            $table->enum('material', ['kain', 'kertas'])->default('kain');
            $table->boolean('with_qr')->default(true);
            $table->unsignedInteger('price_per_unit')->default(3000);
            $table->unsignedInteger('total_price');
            $table->enum('status', ['pending', 'selesai'])->default('pending');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bracelet_orders');
    }
};
