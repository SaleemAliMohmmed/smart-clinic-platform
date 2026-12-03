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
        Schema::create('dental_quiz_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('session_uuid', 64)->unique();
            $table->enum('status', ['started', 'completed', 'converted'])->default('started');
            $table->string('user_name')->nullable();
            $table->string('user_phone')->nullable();
            $table->string('primary_goal')->nullable();
            $table->timestamps();
        });

        Schema::create('dental_quiz_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dental_quiz_session_id')->constrained('dental_quiz_sessions')->onDelete('cascade');
            $table->string('question_key', 50);
            $table->json('selected_options');
            $table->timestamps();
        });

        Schema::create('dental_quiz_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dental_quiz_session_id')->constrained('dental_quiz_sessions')->onDelete('cascade');
            $table->json('recommended_services');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dental_quiz_results');
        Schema::dropIfExists('dental_quiz_answers');
        Schema::dropIfExists('dental_quiz_sessions');
    }
};
