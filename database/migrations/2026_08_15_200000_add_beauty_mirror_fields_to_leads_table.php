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
        Schema::table('leads', function (Blueprint $table) {
            $table->string('email')->nullable()->after('phone');
            $table->string('interest')->nullable()->after('email');
            $table->string('simulation_type')->nullable()->after('interest');
            $table->string('source')->nullable()->after('simulation_type');
            $table->string('session_id')->nullable()->after('source');
            $table->string('result_image_path')->nullable()->after('session_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn([
                'email',
                'interest',
                'simulation_type',
                'source',
                'session_id',
                'result_image_path'
            ]);
        });
    }
};
