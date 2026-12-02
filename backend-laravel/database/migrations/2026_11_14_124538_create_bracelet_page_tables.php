<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bracelet_settings', function (Blueprint $table) {
            $table->id();
            $table->string('image_url')->nullable();
            $table->timestamps();
        });

        Schema::create('bracelet_descriptions', function (Blueprint $table) {
            $table->id();
            $table->text('description');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bracelet_descriptions');
        Schema::dropIfExists('bracelet_settings');
    }
};
