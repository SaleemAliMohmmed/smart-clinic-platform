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
        Schema::create('dental_quizzes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('dental_quiz_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quiz_id')->constrained('dental_quizzes')->onDelete('cascade');
            $table->text('question');
            $table->string('category', 64)->default('oral_hygiene');
            $table->string('difficulty', 32)->default('medium');
            $table->json('options');
            $table->string('correct_answer');
            $table->text('explanation')->nullable();
            $table->integer('sort_order')->default(1);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('dental_health_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quiz_id')->constrained('dental_quizzes')->onDelete('cascade');
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('session_uuid', 64)->unique();
            $table->integer('score')->default(0);
            $table->integer('total_questions')->default(10);
            $table->integer('completion_time_seconds')->default(0);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->foreignId('lead_id')->nullable()->constrained('leads')->onDelete('set null');
            $table->timestamps();
        });

        Schema::create('dental_health_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('dental_health_sessions')->onDelete('cascade');
            $table->foreignId('question_id')->constrained('dental_quiz_questions')->onDelete('cascade');
            $table->string('selected_answer');
            $table->boolean('is_correct')->default(false);
            $table->timestamps();
        });

        Schema::create('dental_health_leads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('dental_health_sessions')->onDelete('cascade');
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('phone');
            $table->string('email')->nullable();
            $table->boolean('consent')->default(true);
            $table->string('source', 64)->default('dental-health-quiz');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dental_health_leads');
        Schema::dropIfExists('dental_health_answers');
        Schema::dropIfExists('dental_health_sessions');
        Schema::dropIfExists('dental_quiz_questions');
        Schema::dropIfExists('dental_quizzes');
    }
};
