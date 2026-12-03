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
        // 1. Doctors table
        Schema::create('doctors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('title')->default('استشاري/أخصائي تجميل وجلدية');
            $table->string('specialty');
            $table->text('bio')->nullable();
            $table->string('photo_path')->nullable();
            $table->string('whatsapp_number')->nullable();
            $table->string('booking_url')->nullable();
            $table->boolean('is_verified')->default(true);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        // 2. Doctor AI Profiles table
        Schema::create('doctor_ai_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->unique()->constrained()->onDelete('cascade');
            $table->text('welcome_message')->nullable();
            $table->string('ai_personality')->default('استشاري خبير، ودود، مهني، ومحيط بتفاصيل خدمات الطبيب');
            $table->text('preparation_info')->nullable();
            $table->text('aftercare_info')->nullable();
            $table->text('clinic_policies')->nullable();
            $table->timestamps();
        });

        // 3. Doctor Services table
        Schema::create('doctor_services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2)->nullable();
            $table->string('price_prefix')->default('يبدأ من');
            $table->integer('duration_minutes')->default(30);
            $table->string('sessions_needed')->default('جلسة واحدة إلى 3 جلسات');
            $table->text('procedure_steps')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 4. Doctor FAQs table
        Schema::create('doctor_faqs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->text('question');
            $table->text('answer');
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        // 5. Doctor Chat Sessions table
        Schema::create('doctor_chat_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->string('session_token', 64)->unique();
            $table->string('user_name')->nullable();
            $table->string('user_phone')->nullable();
            $table->foreignId('lead_id')->nullable()->constrained('leads')->onDelete('set null');
            $table->timestamps();
        });

        // 6. Doctor Chat Messages table
        Schema::create('doctor_chat_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chat_session_id')->constrained('doctor_chat_sessions')->onDelete('cascade');
            $table->enum('sender', ['user', 'assistant']);
            $table->text('message_content');
            $table->timestamps();
        });

        // 7. Add doctor tracking fields to leads table if not exists
        if (Schema::hasTable('leads')) {
            Schema::table('leads', function (Blueprint $table) {
                if (!Schema::hasColumn('leads', 'doctor_id')) {
                    $table->foreignId('doctor_id')->nullable()->after('clinic_id')->constrained()->onDelete('set null');
                }
                if (!Schema::hasColumn('leads', 'whatsapp_clicked')) {
                    $table->boolean('whatsapp_clicked')->default(false)->after('source');
                }
                if (!Schema::hasColumn('leads', 'booking_clicked')) {
                    $table->boolean('booking_clicked')->default(false)->after('whatsapp_clicked');
                }
                if (!Schema::hasColumn('leads', 'selected_service')) {
                    $table->string('selected_service')->nullable()->after('interest');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('doctor_chat_messages');
        Schema::dropIfExists('doctor_chat_sessions');
        Schema::dropIfExists('doctor_faqs');
        Schema::dropIfExists('doctor_services');
        Schema::dropIfExists('doctor_ai_profiles');
        Schema::dropIfExists('doctors');
    }
};
