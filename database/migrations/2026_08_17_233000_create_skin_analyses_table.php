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
        Schema::create('skin_analyses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('session_uuid')->unique();
            $table->string('image_path')->nullable();
            $table->string('status')->default('pending'); // pending, validated, rejected, analyzed, converted
            $table->string('rejection_reason')->nullable();
            $table->integer('overall_score')->nullable();
            $table->json('analysis_result')->nullable();
            $table->string('user_name')->nullable();
            $table->string('user_phone')->nullable();
            $table->boolean('whatsapp_clicked')->default(false);
            $table->boolean('booking_clicked')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('skin_analyses');
    }
};
