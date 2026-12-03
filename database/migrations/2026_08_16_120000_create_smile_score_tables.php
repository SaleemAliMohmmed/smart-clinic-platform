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
        Schema::create('smile_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('session_uuid', 64)->unique();
            $table->enum('status', ['pending', 'validated', 'rejected', 'analyzed', 'converted'])->default('pending');
            $table->boolean('image_processed')->default(false);
            $table->string('validation_status', 50)->default('pending');
            $table->string('rejection_reason', 100)->nullable();
            $table->string('user_name')->nullable();
            $table->string('user_phone')->nullable();
            $table->timestamps();
        });

        Schema::create('smile_analyses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('smile_session_id')->constrained('smile_sessions')->onDelete('cascade');
            $table->unsignedSmallInteger('symmetry_score')->default(80);
            $table->unsignedSmallInteger('color_consistency_score')->default(75);
            $table->unsignedSmallInteger('visible_alignment_score')->default(70);
            $table->unsignedSmallInteger('visibility_score')->default(85);
            $table->string('analysis_version', 20)->default('v1.0-cv');
            $table->json('metadata')->nullable();
            $table->timestamps();
        });

        Schema::create('smile_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('smile_session_id')->constrained('smile_sessions')->onDelete('cascade');
            $table->string('event', 50);
            $table->json('metadata')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('smile_events');
        Schema::dropIfExists('smile_analyses');
        Schema::dropIfExists('smile_sessions');
    }
};
