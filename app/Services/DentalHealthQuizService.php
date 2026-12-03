<?php

namespace App\Services;

use App\Models\Clinic;
use App\Models\DentalQuiz;
use App\Models\DentalHealthSession;
use App\Models\DentalHealthAnswer;
use App\Models\DentalHealthLead;
use App\Models\Lead;
use Illuminate\Support\Str;
use Carbon\Carbon;

class DentalHealthQuizService
{
    /**
     * Get or create active quiz for clinic.
     */
    public function getActiveQuiz(Clinic $clinic): DentalQuiz
    {
        $quiz = DentalQuiz::where('clinic_id', $clinic->id)->where('active', true)->first();

        if (!$quiz) {
            $quiz = DentalQuiz::whereNull('clinic_id')->where('active', true)->first();
        }

        if (!$quiz) {
            // Fallback: seed or create quiz instance
            $quiz = DentalQuiz::create([
                'clinic_id' => $clinic->id,
                'title'     => 'اختبر معلوماتك عن صحة أسنانك 🧪',
                'description' => 'اختبار سريع من 10 أسئلة يساعدك على معرفة مدى معرفتك بأساسيات العناية بالأسنان.',
                'active'    => true,
            ]);
        }

        return $quiz;
    }

    /**
     * Start a new Quiz Session.
     */
    public function startSession(Clinic $clinic, DentalQuiz $quiz): DentalHealthSession
    {
        return DentalHealthSession::create([
            'quiz_id'        => $quiz->id,
            'clinic_id'      => $clinic->id,
            'session_uuid'   => (string) Str::uuid(),
            'started_at'     => Carbon::now(),
            'total_questions'=> $quiz->questions()->count() ?: 10,
        ]);
    }

    /**
     * Complete Quiz, calculate score & educational performance label.
     */
    public function completeQuiz(DentalHealthSession $session, array $userAnswers): array
    {
        $questions = $session->quiz->questions;
        $score = 0;
        $total = $questions->count() ?: 10;
        $incorrectTopics = [];

        foreach ($questions as $q) {
            $selected = $userAnswers[$q->id] ?? null;
            $isCorrect = ($selected === $q->correct_answer);

            if ($isCorrect) {
                $score++;
            } else {
                $incorrectTopics[] = [
                    'question_id'    => $q->id,
                    'question'       => $q->question,
                    'category'       => $q->category,
                    'selected'       => $selected ?: 'لم تفتح الإجابة',
                    'correct_answer' => $q->correct_answer,
                    'explanation'    => $q->explanation,
                ];
            }

            DentalHealthAnswer::updateOrCreate(
                [
                    'session_id'  => $session->id,
                    'question_id' => $q->id,
                ],
                [
                    'selected_answer' => $selected ?: '',
                    'is_correct'      => $isCorrect,
                ]
            );
        }

        $completedAt = Carbon::now();
        $durationSeconds = $session->started_at ? $completedAt->diffInSeconds($session->started_at) : 90;

        $session->update([
            'score'                   => $score,
            'total_questions'         => $total,
            'completion_time_seconds' => $durationSeconds,
            'completed_at'            => $completedAt,
        ]);

        $performanceBadge = $this->getPerformanceBadge($score, $total);

        return [
            'session'           => $session->fresh(),
            'score'             => $score,
            'total'             => $total,
            'performance_badge' => $performanceBadge,
            'incorrect_topics'  => $incorrectTopics,
        ];
    }

    /**
     * Get non-judgmental educational performance label.
     */
    public function getPerformanceBadge(int $score, int $total = 10): array
    {
        if ($score >= 9) {
            return [
                'badge'       => 'ممتاز! ✨',
                'description' => 'لديك معرفة ممتازة بأساسيات العناية بصحة الفم والأسنان.',
                'color'       => 'text-emerald-700 bg-emerald-50 border-emerald-200',
            ];
        }

        if ($score >= 7) {
            return [
                'badge'       => 'جيد جداً 👍',
                'description' => 'لديك أساس معرفي جيد جداً، وهناك بعض النقاط التي يمكنك مراجعتها وتطويرها.',
                'color'       => 'text-cyan-700 bg-cyan-50 border-cyan-200',
            ];
        }

        if ($score >= 5) {
            return [
                'badge'       => 'جيد ⚖️',
                'description' => 'لديك بعض المعلومات الأساسية، ويمكنك الاستفادة من دليل العناية بالأسنان المجاني.',
                'color'       => 'text-amber-700 bg-amber-50 border-amber-200',
            ];
        }

        return [
            'badge'       => 'فرصة رائعة للتطوير 🌱',
            'description' => 'هذه فرصة رائعة لتطوير معرفتك بأساسيات العناية بالأسنان واللثة من خلال الدليل التوعوي.',
            'color'       => 'text-indigo-700 bg-indigo-50 border-indigo-200',
        ];
    }

    /**
     * Create Lead & Generate WhatsApp CTA.
     */
    public function createLead(DentalHealthSession $session, array $data): array
    {
        $name = $data['name'] ?? 'زائر العيادة';
        $phone = $data['phone'] ?? '';
        $email = $data['email'] ?? null;

        $lead = Lead::create([
            'clinic_id'        => $session->clinic_id,
            'name'             => $name,
            'phone'            => $phone,
            'email'            => $email,
            'notes'            => "طلب دليل العناية بالأسنان المجاني - النتيجة في اختبار الصحة: {$session->score}/{$session->total_questions}",
            'selected_service' => 'دليل العناية بالأسنان المجاني',
            'status'           => 'new',
        ]);

        $sessionLead = DentalHealthLead::create([
            'session_id' => $session->id,
            'clinic_id'  => $session->clinic_id,
            'name'       => $name,
            'phone'      => $phone,
            'email'      => $email,
            'consent'    => true,
            'source'     => 'dental-health-quiz',
        ]);

        $session->update(['lead_id' => $lead->id]);

        $clinicPhone = $session->clinic->phone ?? '966126224000';
        $waPhone = preg_replace('/[^0-9]/', '', $clinicPhone);
        if (!str_starts_with($waPhone, '966') && str_starts_with($waPhone, '0')) {
            $waPhone = '966' . substr($waPhone, 1);
        }

        $message = "مرحباً عيادات {$session->clinic->name} 👋\nأنا {$name}، أكملت اختبار صحة الأسنان وحصلت على نتيجة ({$session->score}/{$session->total_questions})، وأرغب في الحصول على دليل العناية بالأسنان المجاني ومناقشة الاستفسارات.\nرقم الجلسة: #{$session->id}";
        $whatsappUrl = "https://wa.me/{$waPhone}?text=" . urlencode($message);

        return [
            'lead'         => $lead,
            'whatsapp_url' => $whatsappUrl,
        ];
    }
}
