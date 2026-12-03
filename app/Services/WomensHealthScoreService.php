<?php

namespace App\Services;

use App\Models\Clinic;
use App\Models\WomenHealthQuestion;
use App\Models\WomenHealthAssessment;
use App\Models\WomenHealthAnswer;
use App\Models\WomenHealthLead;
use App\Models\Lead;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;

class WomensHealthScoreService
{
    protected WhatsAppService $whatsAppService;

    public function __construct(WhatsAppService $whatsAppService)
    {
        $this->whatsAppService = $whatsAppService;
    }

    /**
     * Get or seed active 8 questions for clinic.
     */
    public function getActiveQuestions(Clinic $clinic)
    {
        $questions = WomenHealthQuestion::where('clinic_id', $clinic->id)
            ->where('active', true)
            ->orderBy('sort_order')
            ->get();

        if ($questions->isEmpty()) {
            $questions = WomenHealthQuestion::whereNull('clinic_id')
                ->where('active', true)
                ->orderBy('sort_order')
                ->get();
        }

        if ($questions->isEmpty()) {
            $this->seedDefaultQuestions($clinic);
            $questions = WomenHealthQuestion::where('clinic_id', $clinic->id)
                ->where('active', true)
                ->orderBy('sort_order')
                ->get();
        }

        return $questions;
    }

    /**
     * Seed 8 standard non-diagnostic awareness questions.
     */
    public function seedDefaultQuestions(?Clinic $clinic = null): void
    {
        $clinicId = $clinic?->id;

        $defaultQuestions = [
            [
                'category' => 'المتابعة الصحية',
                'question' => 'هل تحرصين على المتابعة الصحية الدورية المناسبة لكِ ومراجعة الطبيبة عند الحاجة؟',
                'sort_order' => 1,
            ],
            [
                'category' => 'الدورة الشهرية',
                'question' => 'هل تتابعين مواعيد دورتكِ الشهرية وتلاحظين أي تغيرات غير معتادة بانتظام؟',
                'sort_order' => 2,
            ],
            [
                'category' => 'النشاط البدني',
                'question' => 'هل تحرصين على ممارسة نشاط بدني أو رياضة خفيفة بانتظام خلال الأسبوع؟',
                'sort_order' => 3,
            ],
            [
                'category' => 'النوم والراحة',
                'question' => 'هل تحصلين عادةً على قدر كافٍ من النوم الهادئ والراحة الجسدية اليومية؟',
                'sort_order' => 4,
            ],
            [
                'category' => 'التغذية الصحية',
                'question' => 'هل تهتمين باتباع نمط غذائي متوازن يشمل الخضار والبروتين والماء الكافي؟',
                'sort_order' => 5,
            ],
            [
                'category' => 'الفحوصات الدورية',
                'question' => 'هل تتابعين الفحوصات الطبية الدورية والتحاليل الأساسية وفق توصيات الطبيبة؟',
                'sort_order' => 6,
            ],
            [
                'category' => 'الوعي بالأعراض',
                'question' => 'عند ملاحظة تغير صحي أو شعور بإجهاد غير معتاد، هل تحرصين على مناقشته مع مختصة؟',
                'sort_order' => 7,
            ],
            [
                'category' => 'العناية بالذات',
                'question' => 'هل تخصصين وقتاً مستقطعاً يومياً أو أسبوعياً للاسترخاء والعناية بصحتكِ النفسية والجسدية؟',
                'sort_order' => 8,
            ],
        ];

        $standardOptions = [
            ['label' => 'دائمًا', 'score' => 10],
            ['label' => 'غالبًا', 'score' => 8],
            ['label' => 'أحيانًا', 'score' => 5],
            ['label' => 'نادرًا', 'score' => 2],
        ];

        foreach ($defaultQuestions as $item) {
            WomenHealthQuestion::create([
                'clinic_id'  => $clinicId,
                'category'   => $item['category'],
                'question'   => $item['question'],
                'options'    => $standardOptions,
                'sort_order' => $item['sort_order'],
                'active'     => true,
            ]);
        }
    }

    /**
     * Start new assessment session.
     */
    public function startAssessment(Clinic $clinic): WomenHealthAssessment
    {
        return WomenHealthAssessment::create([
            'clinic_id'    => $clinic->id,
            'session_uuid' => (string) Str::uuid(),
            'started_at'   => Carbon::now(),
        ]);
    }

    /**
     * Calculate score server-side, normalize to 0-100 scale, generate dimension breakdown.
     */
    public function calculateScore(WomenHealthAssessment $assessment, array $userAnswers): array
    {
        $questions = $this->getActiveQuestions($assessment->clinic);
        $totalQuestions = $questions->count() ?: 8;

        $earnedPoints = 0;
        $maxPossiblePoints = $totalQuestions * 10;

        $dimensionMap = [];

        foreach ($questions as $q) {
            $selectedLabel = $userAnswers[$q->id] ?? 'نادرًا';
            
            // Map label to score
            $scoreValue = match ($selectedLabel) {
                'دائمًا'  => 10,
                'غالبًا'  => 8,
                'أحيانًا'  => 5,
                default   => 2,
            };

            $earnedPoints += $scoreValue;

            // Group score by dimension category
            $cat = $q->category ?: 'المتابعة الصحية';
            if (!isset($dimensionMap[$cat])) {
                $dimensionMap[$cat] = ['total' => 0, 'earned' => 0];
            }
            $dimensionMap[$cat]['total'] += 10;
            $dimensionMap[$cat]['earned'] += $scoreValue;

            // Save individual answer
            WomenHealthAnswer::updateOrCreate(
                [
                    'assessment_id' => $assessment->id,
                    'question_id'   => $q->id,
                ],
                [
                    'selected_option' => $selectedLabel,
                    'score_earned'    => $scoreValue,
                ]
            );
        }

        // Calculate normalized 0-100 score
        $finalScore = (int) round(($earnedPoints / $maxPossiblePoints) * 100);

        // Dimensional percentage score calculation
        $dimensionScores = [];
        foreach ($dimensionMap as $cat => $data) {
            $dimensionScores[$cat] = (int) round(($data['earned'] / $data['total']) * 100);
        }

        // Determine Level
        $resultLevel = $this->determineResultLevel($finalScore);

        // Highlight positive points & focus points
        $summary = $this->generateResultSummary($dimensionScores);

        $completedAt = Carbon::now();
        $durationSeconds = $assessment->started_at ? $completedAt->diffInSeconds($assessment->started_at) : 45;

        $assessment->update([
            'score'                   => $finalScore,
            'result_level'            => $resultLevel['level'],
            'dimension_scores'        => $dimensionScores,
            'completion_time_seconds' => $durationSeconds,
            'completed_at'            => $completedAt,
        ]);

        return [
            'assessment'       => $assessment->fresh(),
            'score'            => $finalScore,
            'result_level'     => $resultLevel['level'],
            'level_badge'      => $resultLevel['badge'],
            'description'      => $resultLevel['description'],
            'color'            => $resultLevel['color'],
            'dimension_scores' => $dimensionScores,
            'positive_points'  => $summary['positive_points'],
            'focus_points'     => $summary['focus_points'],
        ];
    }

    /**
     * Determine result level text and badge.
     */
    public function determineResultLevel(int $score): array
    {
        if ($score >= 80) {
            return [
                'level'       => 'مستوى وعي مرتفع',
                'badge'       => '🌟 مستوى وعي مرتفع',
                'description' => 'ممتاز جداً! إجاباتك تظهر حرصاً عالياً وممارسة مستمرة لعادات العناية بالصحة والوقاية.',
                'color'       => 'text-emerald-700 bg-emerald-50 border-emerald-200',
            ];
        }

        if ($score >= 60) {
            return [
                'level'       => 'مستوى وعي جيد',
                'badge'       => '🌸 مستوى وعي جيد',
                'description' => 'رائع! لديك أساس توعوي جيد جداً وعادات صحية ممتازة، مع فرصة لتطوير بعض الجوانب البسيطة.',
                'color'       => 'text-rose-700 bg-rose-50 border-rose-200',
            ];
        }

        if ($score >= 40) {
            return [
                'level'       => 'فرصة لتعزيز بعض العادات',
                'badge'       => '🌱 فرصة لتعزيز بعض العادات',
                'description' => 'لديك وعي أساسي طيب، وهذه فرصة ممتازة لإضافة ممارسات بسيطة تعزز صحتك وحيويتك اليومية.',
                'color'       => 'text-amber-700 bg-amber-50 border-amber-200',
            ];
        }

        return [
            'level'       => 'ابدئي بخطوات بسيطة',
            'badge'       => '💗 ابدئي بخطوات بسيطة',
            'description' => 'خطوة أولى رائعة! الاطلاع والتوعية هو البداية المثالية لتبني عادات صحية ومتابعة صحية دقيقة.',
            'color'       => 'text-purple-700 bg-purple-50 border-purple-200',
        ];
    }

    /**
     * Generate positive highlights and focus points.
     */
    public function generateResultSummary(array $dimensionScores): array
    {
        $positive = [];
        $focus = [];

        foreach ($dimensionScores as $cat => $pct) {
            if ($pct >= 70) {
                $positive[] = "متابعة ممتازة في جانب {$cat} ({$pct}%)";
            } else {
                $focus[] = "فرصة لتعزيز جانب {$cat}";
            }
        }

        if (empty($positive)) {
            $positive[] = 'الرغبة والحرص على خوض هذه التجربة التوعوية لتطوير العادات الصحية';
        }
        if (empty($focus)) {
            $focus[] = 'المحافظة والاستمرارية على هذا المستوى العالي من العناية الذاتية';
        }

        return [
            'positive_points' => array_slice($positive, 0, 4),
            'focus_points'    => array_slice($focus, 0, 4),
        ];
    }

    /**
     * Create Lead, Generate PDF report, construct WhatsApp CTA link.
     */
    public function createLead(WomenHealthAssessment $assessment, array $data): array
    {
        $name = trim($data['name'] ?? 'زائرة العيادة');
        $phone = trim($data['phone'] ?? '');
        $email = trim($data['email'] ?? '');

        // 1. Create unified Lead record
        $lead = Lead::create([
            'clinic_id'        => $assessment->clinic_id,
            'name'             => $name,
            'phone'            => $phone,
            'email'            => $email ?: null,
            'notes'            => "طلب دليل العناية بصحة المرأة - النتيجة: {$assessment->score}/100 ({$assessment->result_level})",
            'selected_service' => 'دليل العناية بصحة المرأة المجاني',
            'lead_type'        => 'women_health_score',
            'status'           => 'new',
            'data'             => [
                'assessment_uuid'  => $assessment->session_uuid,
                'score'            => $assessment->score,
                'result_level'     => $assessment->result_level,
                'dimension_scores' => $assessment->dimension_scores,
            ],
        ]);

        // 2. Summary for PDF
        $summary = $this->generateResultSummary($assessment->dimension_scores ?? []);

        // 3. Generate PDF Report using DomPDF
        $pdfPath = null;
        $pdfUrl = null;

        try {
            $pdf = Pdf::loadView('pdf.womens_health_report', [
                'clinic'         => $assessment->clinic,
                'lead'           => $lead,
                'assessment'     => $assessment,
                'positivePoints' => $summary['positive_points'],
                'focusPoints'    => $summary['focus_points'],
            ]);

            $fileName = 'womens_health_report_' . $lead->id . '_' . time() . '.pdf';
            $storagePath = 'public/womens_health_reports/' . $fileName;

            Storage::put($storagePath, $pdf->output());
            $pdfPath = 'storage/womens_health_reports/' . $fileName;
            $pdfUrl = asset($pdfPath);
        } catch (\Exception $e) {
            \Log::error("PDF Generation error for Women's Health report: " . $e->getMessage());
        }

        // 4. Build WhatsApp Message & Link
        $clinicPhone = $assessment->clinic->phone ?? '966126224000';
        $waMessage = $this->whatsAppService->buildWomensHealthMessage(
            $assessment->clinic,
            $name,
            $assessment->score,
            $assessment->result_level,
            $pdfUrl
        );

        $whatsappUrl = $this->whatsAppService->generateWhatsAppLink($clinicPhone, $waMessage);

        // 5. Create WomenHealthLead record
        $womenLead = WomenHealthLead::create([
            'assessment_id' => $assessment->id,
            'clinic_id'     => $assessment->clinic_id,
            'lead_id'       => $lead->id,
            'name'          => $name,
            'phone'         => $phone,
            'email'         => $email ?: null,
            'score'         => $assessment->score,
            'result_level'  => $assessment->result_level,
            'pdf_path'      => $pdfPath,
            'whatsapp_url'  => $whatsappUrl,
        ]);

        $assessment->update(['lead_id' => $lead->id]);

        return [
            'lead'         => $womenLead,
            'pdf_url'      => $pdfUrl,
            'whatsapp_url' => $whatsappUrl,
        ];
    }
}
