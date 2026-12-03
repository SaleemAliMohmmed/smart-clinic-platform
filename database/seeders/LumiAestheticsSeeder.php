<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LumiAestheticsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. إضافة بيانات العيادة الأساسية
        $clinicId = DB::table('clinics')->insertGetId([
            'name' => 'عيادات لومي للتجميل (Lumi Aesthetics)',
            'slug' => 'lumi-aesthetics',
            'logo_path' => null,
            'primary_color' => '#be185d', // Deep Rose
            'secondary_color' => '#d97706', // Luxury Gold
            'phone' => '920000001',
            'email' => 'hello@lumi.example.com',
            'address' => 'جدة - المملكة العربية السعودية',
            'terms_conditions_text' => 'مرحباً بكم في عيادات لومي. يرجى العلم بأن النصائح والاستشارات الطبية التفاعلية المقدمة عبر الموقع أو المساعد الذكي هي لأغراض التوعية والإرشاد العام فقط ولا تعتبر بديلاً عن الكشف السريري المباشر في العيادة. بالحجز أو البدء في الاستشارة أنت تقر بالموافقة على الشروط العامة للعيادة.',
            'clinic_type' => 'beauty',
            'marketing_services' => json_encode(['beauty_quiz', 'beauty_mirror', 'ai_skin_analysis']),
            'quick_ai_prompt' => 'أنت مساعد ذكي لعيادات لومي بجدة (خبرة 20 عاماً). أجب عن استفسارات العملاء بلطف وبشكل يركز على العناية بالبشرة والليزر والتجميل، واختم بدعوتهم لحجز موعد عبر الاتصال بـ 920000001.',
            'smart_ai_prompt' => 'أنت مستشار طبي ذكي لعيادات لومي المتخصصة في الجلدية، التجميل، الليزر، والأسنان بجدة. بفضل خبرة العيادات الممتدة لـ 20 عاماً، ركز في حوارك على تقديم نصائح للعناية بالبشرة، التجميل الآمن، والحصول على نتائج طبيعية تعزز ثقة المريضة دون تغيير مبالغ فيه في الملامح. وجه المريضة لحجز استشارة مع أطبائنا المتميزين مثل د. ريم الأحمد أو د. طارق السالم، واقترح عليها إجراء اختبار مظهرها التجميلي مجاناً عبر موقعنا أو الاتصال بنا على 920000001.',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 2. إضافة الخدمات
        DB::table('services')->insert([
            [
                'clinic_id' => $clinicId,
                'title' => 'الليزر للرجال',
                'description' => 'حل متطور لإزالة الشعر غير المرغوب فيه للرجال باستخدام أحدث التقنيات الطبية والخبرة لضمان تجربة آمنة وفعالة بديلة للحلاقة التقليدية المستمرة.',
                'icon_path' => 'images/services/laser-men.png',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'title' => 'إزالة الشعر بالليزر',
                'description' => 'التخلص الفعال والآمن من الشعر الزائد باستخدام أحدث أجهزة الليزر العالمية المعتمدة لتقديم تجربة علاجية مريحة ونتائج تدوم طويلاً للعناية الشخصية.',
                'icon_path' => 'images/services/laser.png',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'title' => 'حقن البلازما (PRP)',
                'description' => 'إجراء تجميلي متطور لتنشيط خلايا البشرة وتحفيز إنتاج الكولاجين الطبيعي لعلاج علامات تقدم السن وتجديد حيوية الشعر والهالات السوداء.',
                'icon_path' => 'images/services/prp.png',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'title' => 'تحديد ملامح الوجه والفيلر',
                'description' => 'حقن الفيلر الفاخر لتكبير وتحديد الشفاه، وتعديل استقامة الأنف، وكونتور الوجه الكامل للحصول على نتائج طبيعية جذابة تعزز ثقتك بنفسك.',
                'icon_path' => 'images/services/filler.png',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'title' => 'جلسات نضارة وتصفية البشرة',
                'description' => 'تنظيف طبي عميق للبشرة لتقشير الخلايا الميتة وتغذية المسام بالسيروم الفعال لتفتيح وتوحيد لون البشرة واستعادة إشراقها.',
                'icon_path' => 'images/services/skin-glow.png',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        ]);

        // 3. إضافة الأطباء
        DB::table('team_members')->insert([
            [
                'clinic_id' => $clinicId,
                'name' => 'د. ريم الأحمد',
                'specialty' => 'نائب جلدية وتجميل',
                'bio' => 'نائب الجلدية والتجميل بعيادات لومي، متخصصة في كونتور الوجه الكامل وحقن الفيلر والبوتوكس وخيوط الشد التجميلية وإعادة نضارة البشرة.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'name' => 'د. طارق السالم',
                'specialty' => 'استشاري جلدية وتجميل',
                'bio' => 'استشاري الجلدية والتجميل بعيادات لومي، يمتلك خبرة طويلة في علاج الأمراض الجلدية وتصميم خطط العلاج التجميلي المتقدم باستخدام أحدث الأجهزة العالمية.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'name' => 'د. لينا الخطيب',
                'specialty' => 'مقيم جلدية وتجميل',
                'bio' => 'طبيبة مقيم جلدية وتجميل بعيادات لومي، متخصصة في جلسات الليزر، تنظيف البشرة، الميزوثيرابي، حقن البلازما، وتقشير البشرة العلاجي.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'name' => 'د. غادة الناصر',
                'specialty' => 'نائب جلدية وتجميل',
                'bio' => 'نائب الجلدية والتجميل بعيادات لومي، متخصصة في إجراءات تحديد الفك (تكساس)، إبراز الذقن، وتعديل استقامة الأنف بالفيلر بنتائج طبيعية.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'name' => 'د. خالد المنصور',
                'specialty' => 'استشاري جراحة التجميل',
                'bio' => 'استشاري جراحة التجميل، متخصص في عمليات نحت الجسم، وتنسيق القوام، وعمليات شد الوجه التجميلية بأعلى معايير الأمان.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'name' => 'د. رنا الفارس',
                'specialty' => 'مقيم جلدية وتجميل',
                'bio' => 'طبيبة مقيم جلدية وتجميل، متخصصة في علاج الندبات وآثار الحبوب، وجلسات الفراكشنال ليزر، وتوريد الشفاه، والعناية بالبشرة.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'name' => 'د. لمى الحسن',
                'specialty' => 'نائب جلدية وتجميل',
                'bio' => 'نائب الجلدية والتجميل، خبيرة في حقن البوتوكس للتجاعيد وعلاج فرط التعرق، وجلسات البلازما الذهبية لنضارة الوجه والشعر.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'clinic_id' => $clinicId,
                'name' => 'د. ندى الكريم',
                'specialty' => 'أخصائية العناية والجمال',
                'bio' => 'أخصائية علاج مشاكل البشرة والترطيب العميق، متخصصة في جلسات الهيدرافيشيال والديرمابن والتقشير الكيميائي والروتيني الطبي للبشرة.',
                'image_path' => null,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        ]);
    }
}
