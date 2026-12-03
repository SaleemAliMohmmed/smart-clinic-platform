<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('city', 100)->default('جدة');
            $table->string('address');
            $table->string('hours')->default('السبت - الخميس: 9 ص - 9 م');
            $table->string('phone')->nullable();
            $table->text('google_maps_url')->nullable();
            $table->string('image_path')->nullable();
            $table->boolean('is_open_now')->default(true);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(1);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('branches');
    }
};
