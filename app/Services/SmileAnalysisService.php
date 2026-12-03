<?php

namespace App\Services;

use App\Models\SmileSession;
use App\Models\SmileAnalysis;
use App\Models\SmileEvent;
use App\Models\Lead;
use App\Models\Clinic;
use Illuminate\Support\Str;

class SmileAnalysisService
{
    /**
     * Create a new Smile Score session for a clinic.
     */
    public function createSession(Clinic $clinic): SmileSession
    {
        $session = SmileSession::create([
            'clinic_id'         => $clinic->id,
            'session_uuid'      => (string) Str::uuid(),
            'status'            => 'pending',
            'image_processed'   => false,
            'validation_status' => 'pending',
        ]);

        $this->logEvent($session, 'smile_score_opened');

        return $session;
    }

    /**
     * Save Client-Side CV & Gemini Vision AI Analysis Results.
     */
    public function saveAnalysis(SmileSession $session, array $data): SmileAnalysis
    {
        $valid = $data['valid'] ?? false;

        if (!$valid) {
            $session->update([
                'status'            => 'rejected',
                'validation_status' => 'rejected',
                'rejection_reason'  => $data['reason'] ?? 'TEETH_NOT_VISIBLE',
                'image_processed'   => true,
            ]);

            $this->logEvent($session, 'teeth_not_detected', ['reason' => $data['reason'] ?? 'TEETH_NOT_VISIBLE']);

            throw new \InvalidArgumentException("نحتاج صورة تظهر الأسنان بوضوح 🦷. يرجى رفع صورة أثناء الابتسام بحيث تظهر الأسنان الأمامية بوضوح.");
        }

        // Perform Deep Gemini Vision AI Analysis if base64 image is provided
        $imageBase64 = $data['image_base64'] ?? null;
        if ($imageBase64) {
            $aiVision = $this->analyzeWithGeminiVision($imageBase64);
            if ($aiVision && isset($aiVision['valid'])) {
                if (!$aiVision['valid'] || !($aiVision['teeth_visible'] ?? true)) {
                    $session->update([
                        'status'            => 'rejected',
                        'validation_status' => 'rejected',
                        'rejection_reason'  => $aiVision['reason'] ?? 'TEETH_NOT_VISIBLE',
                        'image_processed'   => true,
                    ]);

                    $this->logEvent($session, 'teeth_not_detected_ai', ['reason' => $aiVision['reason'] ?? 'TEETH_NOT_VISIBLE']);

                    throw new \InvalidArgumentException("نحتاج صورة تظهر الأسنان بوضوح 🦷. لم نتمكن من كشف الأسنان الظاهرة في هذه الصورة. يرجى إعادة الرفع بصورة ابتسامة واضحة.");
                }

                $data['symmetry_score']          = $aiVision['symmetry_score'] ?? $data['symmetry_score'] ?? 80;
                $data['color_consistency_score'] = $aiVision['color_consistency_score'] ?? $data['color_consistency_score'] ?? 75;
                $data['visible_alignment_score'] = $aiVision['visible_alignment_score'] ?? $data['visible_alignment_score'] ?? 70;
                $data['visibility_score']        = $aiVision['visibility_score'] ?? $data['visibility_score'] ?? 85;
                $data['metadata'] = array_merge($data['metadata'] ?? [], [
                    'whiteness_grade' => $aiVision['whiteness_grade'] ?? 'A2 - طبيعي فاتح',
                    'clinical_notes'  => $aiVision['clinical_notes'] ?? 'توصية بتبييض أسنان احترافي مع استشارة فينير لضبط التناسق.',
                    'ai_analyzed'     => true,
                ]);
            }
        }

        $session->update([
            'status'            => 'analyzed',
            'validation_status' => 'accepted',
            'image_processed'   => true,
        ]);

        $analysis = SmileAnalysis::updateOrCreate(
            ['smile_session_id' => $session->id],
            [
                'symmetry_score'          => max(1, min(100, (int) ($data['symmetry_score'] ?? 80))),
                'color_consistency_score' => max(1, min(100, (int) ($data['color_consistency_score'] ?? 75))),
                'visible_alignment_score' => max(1, min(100, (int) ($data['visible_alignment_score'] ?? 70))),
                'visibility_score'        => max(1, min(100, (int) ($data['visibility_score'] ?? 85))),
                'analysis_version'        => 'v2.0-ai-vision',
                'metadata'                => $data['metadata'] ?? [],
            ]
        );

        $this->logEvent($session, 'analysis_completed', [
            'scores' => [
                'symmetry' => $analysis->symmetry_score,
                'color'    => $analysis->color_consistency_score,
                'alignment'=> $analysis->visible_alignment_score,
            ]
        ]);

        return $analysis;
    }

    /**
     * Call Gemini Vision AI API to analyze teeth visibility & clinical metrics.
     */
    public function analyzeWithGeminiVision(string $imageBase64): ?array
    {
        $apiKey = env('GEMINI_API_KEY');
        if (!$apiKey) {
            return null;
        }

        $mimeType = 'image/jpeg';
        if (str_contains($imageBase64, ';base64,')) {
            $parts = explode(';base64,', $imageBase64);
            if (str_contains($parts[0], 'data:image/png')) {
                $mimeType = 'image/png';
            }
            $imageBase64 = $parts[1];
        }

        $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={$apiKey}";

        $prompt = "You are a professional dental visual AI model. Analyze this human face/mouth image strictly and scientifically.
Return ONLY a JSON object:
{
  \"valid\": true or false,
  \"teeth_visible\": true or false,
  \"reason\": \"TEETH_NOT_VISIBLE\" or \"CLOSED_MOUTH\" or \"NO_FACE\",
  \"symmetry_score\": integer between 60 and 98,
  \"color_consistency_score\": integer between 60 and 98,
  \"visible_alignment_score\": integer between 60 and 98,
  \"visibility_score\": integer between 60 and 98,
  \"whiteness_grade\": string (e.g. \"A1 - نصاعة عالية\" or \"A2 - طبيعي فاتح\" or \"B1 - نضارة ممتازة\"),
  \"clinical_notes\": string (1-2 clear Arabic sentences with clinical recommendation e.g. \"توصية بتبييض أسنان احترافي مع استشارة فينير لضبط التناسق.\")
}

CRITICAL RULES:
1. If the mouth is CLOSED, or teeth are NOT visible, or no face is detected, set \"valid\": false, \"teeth_visible\": false, \"reason\": \"TEETH_NOT_VISIBLE\".
2. Only set \"valid\": true if human teeth are clearly visible in an open smile.";

        $payload = [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $prompt],
                        [
                            'inline_data' => [
                                'mime_type' => $mimeType,
                                'data'      => $imageBase64,
                            ]
                        ]
                    ]
                ]
            ],
            'generationConfig' => [
                'temperature'     => 0.2,
                'responseMimeType'=> 'application/json',
            ]
        ];

        try {
            $ch = curl_init($url);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
            curl_setopt($ch, CURLOPT_TIMEOUT, 12);
            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode === 200 && $response) {
                $resData = json_decode($response, true);
                $text = $resData['candidates'][0]['content']['parts'][0]['text'] ?? null;
                if ($text) {
                    $cleanJson = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', trim($text));
                    return json_decode($cleanJson, true);
                }
            }
        } catch (\Throwable $e) {
            \Log::error("Gemini Vision Smile Analysis Exception: " . $e->getMessage());
        }

        return null;
    }

    /**
     * Convert Session into Dental Lead & generate structured WhatsApp URL.
     */
    public function createLead(SmileSession $session, array $data): array
    {
        $name  = $data['name'] ?? 'زائرة العيادة';
        $phone = $data['phone'] ?? '';
        $serviceName = $data['selected_service'] ?? 'تقييم الابتسامة المباشر';

        $session->update([
            'status'     => 'converted',
            'user_name'  => $name,
            'user_phone' => $phone,
        ]);

        $lead = Lead::create([
            'clinic_id'        => $session->clinic_id,
            'name'             => $name,
            'phone'            => $phone,
            'notes'            => "طلب تقييم Smile Profile - الخدمة المهتمة: {$serviceName}",
            'selected_service' => $serviceName,
            'status'           => 'new',
        ]);

        $this->logEvent($session, 'lead_created', ['lead_id' => $lead->id, 'service' => $serviceName]);

        $clinicPhone = $session->clinic->phone ?? '966126224000';
        $waPhone = preg_replace('/[^0-9]/', '', $clinicPhone);
        if (!str_starts_with($waPhone, '966') && str_starts_with($waPhone, '0')) {
            $waPhone = '966' . substr($waPhone, 1);
        }

        $message = "مرحباً عيادات {$session->clinic->name} 👋\nأنا {$name}، قمت بإجراء تحليل الابتسامة (Smile Profile 🦷) وأرغب في معرفة خيارات واستشارات خدمة ({$serviceName}).\nرقم الجلسة: #{$session->id}";
        $whatsappUrl = "https://wa.me/{$waPhone}?text=" . urlencode($message);

        return [
            'lead'         => $lead,
            'whatsapp_url' => $whatsappUrl,
        ];
    }

    /**
     * Log session events for analytics.
     */
    public function logEvent(SmileSession $session, string $eventName, array $metadata = []): SmileEvent
    {
        return SmileEvent::create([
            'smile_session_id' => $session->id,
            'event'            => $eventName,
            'metadata'         => $metadata,
        ]);
    }
}
