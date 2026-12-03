<?php

namespace App\Services;

use App\Models\Clinic;
use App\Models\DentalQuizSession;
use App\Models\DentalQuizAnswer;
use App\Models\DentalQuizResult;
use App\Models\Lead;
use Illuminate\Support\Str;

class DentalQuizService
{
    /**
     * Create new Quiz Session for a clinic.
     */
    public function createSession(Clinic $clinic): DentalQuizSession
    {
        return DentalQuizSession::create([
            'clinic_id'    => $clinic->id,
            'session_uuid' => (string) Str::uuid(),
            'status'       => 'started',
        ]);
    }

    /**
     * Complete Quiz, save answers & generate educational recommendations.
     */
    public function completeQuiz(DentalQuizSession $session, array $answers): array
    {
        // 1. Save answers
        foreach ($answers as $qKey => $selected) {
            DentalQuizAnswer::updateOrCreate(
                [
                    'dental_quiz_session_id' => $session->id,
                    'question_key'           => $qKey,
                ],
                [
                    'selected_options' => is_array($selected) ? $selected : [$selected],
                ]
            );
        }

        // Extract concerns & goals
        $concerns = $answers['concerns'] ?? [];
        $goal     = is_array($answers['goal'] ?? null) ? ($answers['goal'][0] ?? '') : ($answers['goal'] ?? '');
        $preference = is_array($answers['preference'] ?? null) ? ($answers['preference'][0] ?? '') : ($answers['preference'] ?? '');

        $session->update([
            'status'       => 'completed',
            'primary_goal' => $goal,
        ]);

        // 2. Process Recommendation Engine Mapping
        $recommendations = $this->calculateRecommendations($concerns, $goal, $preference);

        $result = DentalQuizResult::updateOrCreate(
            ['dental_quiz_session_id' => $session->id],
            ['recommended_services' => $recommendations]
        );

        return [
            'session'         => $session->fresh(),
            'recommendations' => $recommendations,
        ];
    }

    /**
     * Configurable Recommendation Mapping Engine.
     */
    protected function calculateRecommendations(array $concerns, string $goal, string $preference): array
    {
        $recommendationsMap = [
            'اصفرار الأسنان' => [
                [
                    'title' => 'تبييض الأسنان الاحترافي',
                    'reason' => 'مرتبط بهدفك: تحسين بدرجة لون الأسنان ودرجة إشراق الابتسامة بالعيادة.',
                    'icon' => '✨',
                ],
                [
                    'title' => 'التنظيف الدوري وتلميع الأسنان',
                    'reason' => 'خطوة أساسية لإزالة التكلسات والبقع السطحية وإعادة اللمعان الطبيعي.',
                    'icon' => '🧼',
                ],
            ],
            'تزاحم الأسنان' => [
                [
                    'title' => 'تقويم الأسنان و Invisalign',
                    'reason' => 'مرتبط بهدفك: تعديل اصطفاف الأسنان باستخدام التقويم الشفاف الرقمي iTero.',
                    'icon' => '🦷',
                ],
                [
                    'title' => 'فحص واستشارة تقويمية',
                    'reason' => 'خطوة مناسبة لتقييم الإطباق وتحديد الخيارات المناسبة مع الاستشاري.',
                    'icon' => '🔎',
                ],
            ],
            'فراغات بين الأسنان' => [
                [
                    'title' => 'تقويم الأسنان الشفاف Invisalign',
                    'reason' => 'من الخيارات المتاحة لإغلاق الفراغات وتنسيق مظهر الابتسامة بدقة.',
                    'icon' => '🦷',
                ],
                [
                    'title' => 'عدسات الفينير التجميلية',
                    'reason' => 'خيار تجميل سريع لتغطية الفراغات البسيطة وتصميم الابتسامة.',
                    'icon' => '😁',
                ],
            ],
            'أسنان مكسورة أو متضررة' => [
                [
                    'title' => 'التركيبات السنية (زيركون وإيماكس)',
                    'reason' => 'لحماية وتعويض الجزء المتضرر من السن وإعادة شكله الطبيعي القوي.',
                    'icon' => '💎',
                ],
                [
                    'title' => 'إعادة ترميم وبناء الأسنان',
                    'reason' => 'بناء السن بالحشوات التجميلية النانو سلكية عالية الصلابة.',
                    'icon' => '🛠️',
                ],
            ],
            'ألم أو حساسية' => [
                [
                    'title' => 'علاج العصب بالمجهر الإلكتروني',
                    'reason' => 'من الخيارات التي يمكنك مناقشتها مع الطبيب لعلاج أسباب الألم والحساسية.',
                    'icon' => '🔬',
                ],
                [
                    'title' => 'فحص شامل وتحديد مصدر الحساسية',
                    'reason' => 'خطوة فورية لفحص جذور ومينا الأسنان وحمايتها.',
                    'icon' => '🩺',
                ],
            ],
            'اللثة' => [
                [
                    'title' => 'علاج وتنسيق اللثة بالليزر',
                    'reason' => 'لعلاج التهابات اللثة وحماية البنية الداعمة وتوريدها.',
                    'icon' => '🌿',
                ],
            ],
            'مظهر الابتسامة' => [
                [
                    'title' => 'تجميل وتصميم الابتسامة (ابتسامة هوليوود)',
                    'reason' => 'تصميم الابتسامة الرقمي المطابق لملامح الوجه والعدسات التجميلية.',
                    'icon' => '😁',
                ],
            ],
        ];

        $list = [];
        $addedTitles = [];

        foreach ($concerns as $concern) {
            if (isset($recommendationsMap[$concern])) {
                foreach ($recommendationsMap[$concern] as $item) {
                    if (!in_array($item['title'], $addedTitles)) {
                        $list[] = $item;
                        $addedTitles[] = $item['title'];
                    }
                }
            }
        }

        // Always append General Examination as a foundational safe step
        if (!in_array('فحص شامل واستشارة طبيب', $addedTitles)) {
            $list[] = [
                'title' => 'فحص شامل واستشارة طبيب',
                'reason' => 'خطوة أساسية تتيح للطبيب تقييم الحالة سريرياً وتحديد الخطة المناسبة لك.',
                'icon' => '🩺',
            ];
        }

        return array_slice($list, 0, 4);
    }

    /**
     * Convert Quiz Session into Lead & generate WhatsApp CTA.
     */
    public function createLead(DentalQuizSession $session, array $data): array
    {
        $name = $data['name'] ?? 'زائر العيادة';
        $phone = $data['phone'] ?? '';
        $service = $data['selected_service'] ?? 'استشارة تقييم الابتسامة';

        $session->update([
            'status'     => 'converted',
            'user_name'  => $name,
            'user_phone' => $phone,
        ]);

        $lead = Lead::create([
            'clinic_id'        => $session->clinic_id,
            'name'             => $name,
            'phone'            => $phone,
            'notes'            => "أكمل تقييم ما العلاج المناسب لابتسامتك - الهدف: {$session->primary_goal}",
            'selected_service' => $service,
            'status'           => 'new',
        ]);

        $clinicPhone = $session->clinic->phone ?? '966126224000';
        $waPhone = preg_replace('/[^0-9]/', '', $clinicPhone);
        if (!str_starts_with($waPhone, '966') && str_starts_with($waPhone, '0')) {
            $waPhone = '966' . substr($waPhone, 1);
        }

        $message = "مرحباً عيادات {$session->clinic->name} 👋\nأنا {$name}، أكملت تقييم \"ما العلاج المناسب لابتسامتك؟ 🦷\" وأرغب في معرفة خيارات واستشارات خدمة ({$service}).\nرقم التقييم: #{$session->id}";
        $whatsappUrl = "https://wa.me/{$waPhone}?text=" . urlencode($message);

        return [
            'lead'         => $lead,
            'whatsapp_url' => $whatsappUrl,
        ];
    }
}
