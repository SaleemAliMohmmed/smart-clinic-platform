<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ClinicSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \App\Models\Clinic::create([
            'name' => 'عيادة الأسنان المتقدمة (Advanced Dental)',
            'slug' => 'dental-clinic',
            'logo_path' => null,
            'primary_color' => '#2563eb', // Royal Blue
            'secondary_color' => '#1e3a8a', // Dark Blue
            'phone' => '+966 50 123 4567',
            'email' => 'hello@advanced-dental.example.com',
            'address' => 'المملكة العربية السعودية، الرياض، طريق الملك عبد العزيز',
            'quick_ai_prompt' => 'أنت مساعد ذكي لعيادة الأسنان المتقدمة. أجب عن استفسارات المرضى باختصار وودية في حدود 30 كلمة.',
            'smart_ai_prompt' => 'أنت مستشار طبي متخصص في طب وجراحة الفم والأسنان لعيادة الأسنان المتقدمة. التزم بالبروتوكولات الطبية المعتمدة لتقديم توجيهات أولية ومقترحات للحجز وتجنب التشخيص النهائي بدون فحص عيادي.',
            'terms_conditions_text' => 'مرحباً بكم في عيادة الأسنان المتقدمة. يرجى العلم بأن الاستشارات الطبية عبر الإنترنت هي استشارات إرشادية وتوجيهية فقط ولا تغني بأي حال من الأحوال عن الزيارة الفعلية للعيادة وإجراء الفحص السريري وصور الأشعة اللازمة. بالحجز أو البدء بالاستشارة أنت توافق على هذه الشروط والأحكام.',
            'clinic_type' => 'dental',
            'marketing_services' => ['smile_makeover'],
        ]);

        \App\Models\Clinic::create([
            'name' => 'عيادة الجلدية والتجميل (Derma & Beauty)',
            'slug' => 'dermatology-clinic',
            'logo_path' => null,
            'primary_color' => '#16a34a', // Green
            'secondary_color' => '#14532d', // Dark Green
            'phone' => '+966 50 987 6543',
            'email' => 'hello@derma-beauty.example.com',
            'address' => 'المملكة العربية السعودية، جدة، شارع التحلية',
            'quick_ai_prompt' => 'أنت مساعد ذكي لعيادة الجلدية والتجميل. أجب عن استفسارات المرضى باختصار وودية في حدود 30 كلمة وبشكل يركز على العناية بالبشرة.',
            'smart_ai_prompt' => 'أنت مستشار طبي متخصص في الأمراض الجلدية وتجميل الجلد لعيادة الجلدية والتجميل. قدم نصائح للعناية بالبشرة والبروتوكولات العلاجية التجميلية مع التنبيه بضرورة الفحص المباشر للحالات الجلدية المزمنة.',
            'terms_conditions_text' => 'مرحباً بكم في عيادة الجلدية والتجميل. يرجى العلم بأن النصائح الطبية المقدمة عبر المنصة هي نصائح عامة للعناية والتوعية بالبشرة والجلد. الحالات المرضية الحادة تتطلب فحصاً مباشراً في العيادة. بمتابعة استخدام خدماتنا أنت تقر بالموافقة على الشروط العامة للعيادة.',
            'clinic_type' => 'beauty',
            'marketing_services' => ['beauty_quiz'],
        ]);
    }
}
