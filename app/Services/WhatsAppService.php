<?php

namespace App\Services;

use App\Models\Clinic;

class WhatsAppService
{
    /**
     * Format phone number to international WhatsApp standard (e.g. 96650XXXXXXX).
     */
    public function formatPhoneNumber(string $phone): string
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        if (str_starts_with($cleaned, '0')) {
            $cleaned = '966' . substr($cleaned, 1);
        }
        return $cleaned;
    }

    /**
     * Generate direct wa.me link with pre-filled message text.
     */
    public function generateWhatsAppLink(string $phone, string $message): string
    {
        $formattedPhone = $this->formatPhoneNumber($phone);
        return "https://wa.me/{$formattedPhone}?text=" . urlencode($message);
    }

    /**
     * Build standard WhatsApp message for Women's Health Awareness Score.
     */
    public function buildWomensHealthMessage(Clinic $clinic, string $userName, int $score, string $resultLevel, ?string $pdfUrl = null): string
    {
        $msg = "أهلاً بكِ 🌸\n\n";
        $msg .= "شكراً لاستخدام مؤشر الوعي والعناية بصحة المرأة لدى عيادات {$clinic->name}.\n\n";
        $msg .= "📊 نتيجتكِ: {$score} / 100\n";
        $msg .= "🏷️ المستوى: {$resultLevel}\n\n";
        $msg .= "أرسلنا لكِ دليل العناية التوعوي لمراجعة بعض أساسيات صحة المرأة والعناية الذاتية.\n";

        if ($pdfUrl) {
            $msg .= "\n📄 رابط تحفيظ دليلكِ الشخصي (PDF):\n{$pdfUrl}\n";
        }

        $msg .= "\nيمكنكِ التواصل المباشر معنا لحجز موعد أو مناقشة أي استفسارات طبية مع الفريق المختص.";

        return $msg;
    }
}
