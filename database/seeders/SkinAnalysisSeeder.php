<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Clinic;

class SkinAnalysisSeeder extends Seeder
{
    public function run(): void
    {
        Clinic::all()->each(function ($clinic) {
            $types = $clinic->clinic_types;
            if (in_array('beauty', $types) || in_array('dermatology', $types) || in_array('aesthetic', $types) || $clinic->clinic_type === 'beauty') {
                $services = $clinic->marketing_services ?? [];
                if (!in_array('ai_skin_analysis', $services)) {
                    $services[] = 'ai_skin_analysis';
                    $clinic->marketing_services = $services;
                    $clinic->save();
                }
            }
        });
    }
}
