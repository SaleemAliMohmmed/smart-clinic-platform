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
        Schema::create('women_health_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('category', 64)->default('المتابعة الصحية');
            $table->text('question');
            $table->json('options');
            $table->integer('sort_order')->default(1);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('women_health_assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('session_uuid', 64)->unique();
            $table->integer('score')->default(0);
            $table->string('result_level', 64)->default('مستوى وعي جيد');
            $table->json('dimension_scores')->nullable();
            $table->integer('completion_time_seconds')->default(0);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->foreignId('lead_id')->nullable()->constrained('leads')->onDelete('set null');
            $table->timestamps();
        });

        Schema::create('women_health_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('women_health_assessments')->onDelete('cascade');
            $table->foreignId('question_id')->constrained('women_health_questions')->onDelete('cascade');
            $table->string('selected_option');
            $table->integer('score_earned')->default(0);
            $table->timestamps();
        });

        Schema::create('women_health_leads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('women_health_assessments')->onDelete('cascade');
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->foreignId('lead_id')->nullable()->constrained('leads')->onDelete('set null');
            $table->string('name');
            $table->string('phone');
            $table->string('email')->nullable();
            $table->integer('score')->default(0);
            $table->string('result_level', 64)->default('مستوى وعي جيد');
            $table->string('pdf_path')->nullable();
            $table->text('whatsapp_url')->nullable();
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
        Schema::dropIfExists('women_health_leads');
        Schema::dropIfExists('women_health_answers');
        Schema::dropIfExists('women_health_assessments');
        Schema::dropIfExists('women_health_questions');
    }
};
