<?php

namespace App\Services;

use App\Models\Doctor;
use App\Models\DoctorChatSession;
use App\Models\DoctorChatMessage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DoctorAiService
{
    /**
     * Generate AI response grounded strictly in the Doctor's Knowledge Base.
     */
    public function answerUserQuestion(DoctorChatSession $session, string $userMessage): array
    {
        $doctor = Doctor::with(['clinic', 'aiProfile', 'services', 'faqs'])->find($session->doctor_id);
        if (!$doctor) {
            return [
                'reply' => 'عذراً، لم نتمكن من العثور على ملف الطبيب المطلوبة استشارته حالياً.',
                'show_cta' => true,
                'interaction_count' => 1
            ];
        }

        // Save User Message
        DoctorChatMessage::create([
            'chat_session_id' => $session->id,
            'sender'          => 'user',
            'message_content' => $userMessage,
        ]);

        // Get past messages for context (last 6 messages)
        $pastMessages = DoctorChatMessage::where('chat_session_id', $session->id)
            ->orderBy('created_at', 'asc')
            ->take(10)
            ->get();

        $interactionCount = DoctorChatMessage::where('chat_session_id', $session->id)
            ->where('sender', 'user')
            ->count();

        // Safety Guardrail Checks
        if ($this->isDiagnosticOrPrescribingQuery($userMessage)) {
            $reply = "تحديد الخيار الأنسب لك يحتاج إلى تقييم عياني من الطبيب. يمكنك إرسال سؤالك لفريق العيادة للحصول على مساعدة مباشرة وحجز موعد استشارة.";
            $this->saveAssistantMessage($session->id, $reply);
            return [
                'reply' => $reply,
                'show_cta' => $interactionCount >= 2,
                'interaction_count' => $interactionCount,
            ];
        }

        // Build Doctor Grounded Knowledge Prompt
        $systemPrompt = $this->buildDoctorKnowledgePrompt($doctor);

        // Call Gemini API
        $reply = $this->callGeminiForDoctor($systemPrompt, $pastMessages, $doctor);

        // Save Assistant Reply
        $this->saveAssistantMessage($session->id, $reply);

        // Determine if CTA should be shown (after 3 interactions or if explicitly asked)
        $showCta = $interactionCount >= 3 || $this->containsBookingIntent($userMessage);

        return [
            'reply'             => $reply,
            'show_cta'          => $showCta,
            'interaction_count' => $interactionCount,
        ];
    }

    /**
     * Build Doctor Knowledge Context.
     */
    protected function buildDoctorKnowledgePrompt(Doctor $doctor): string
    {
        $aiProfile = $doctor->aiProfile;
        $rawDocName = $doctor->name ?? '';
        $cleanDocName = "د. " . trim(preg_replace('/^(د\.|دكـتور|دكتور|طبيب|الأخصائي|الأخصائية|الاستشاري|الاستشارية)\s*/u', '', $rawDocName));

        $servicesText = "";
        foreach ($doctor->services as $idx => $svc) {
            $num = $idx + 1;
            $servicesText .= "{$num}. خدمة: {$svc->name}\n";
            $servicesText .= "   - الوصف: {$svc->description}\n";
            $servicesText .= "   - السعر: {$svc->price_prefix} {$svc->price} ريال\n";
            $servicesText .= "   - مدة الجلسة: {$svc->duration_minutes} دقيقة\n";
            $servicesText .= "   - عدد الجلسات: {$svc->sessions_needed}\n";
            if ($svc->procedure_steps) {
                $servicesText .= "   - خطوات الإجراء: {$svc->procedure_steps}\n";
            }
            $servicesText .= "\n";
        }

        $clinicServicesText = "";
        if ($doctor->clinic && $doctor->clinic->services) {
            foreach ($doctor->clinic->services as $idx => $csvc) {
                $num = $idx + 1;
                $clinicServicesText .= "{$num}. {$csvc->title}: {$csvc->description}\n";
            }
        }

        $faqsText = "";
        foreach ($doctor->faqs as $idx => $faq) {
            $num = $idx + 1;
            $faqsText .= "س{$num}: {$faq->question}\nج{$num}: {$faq->answer}\n\n";
        }

        $clinicType = strtolower($doctor->clinic->clinic_type ?? 'beauty');
        $specialty = strtolower($doctor->specialty ?? '');
        $clinicName = mb_strtolower($doctor->clinic->name ?? '');

        $isWomenHealth = strpos($clinicType, 'women') !== false 
            || mb_strpos($clinicName, 'مرأة') !== false 
            || mb_strpos($clinicName, 'نساء') !== false 
            || mb_strpos($clinicName, 'حمل') !== false 
            || mb_strpos($specialty, 'نساء') !== false 
            || mb_strpos($specialty, 'عقم') !== false;

        $womenHealthInstructions = "";
        if ($isWomenHealth) {
            $womenHealthInstructions = "\n5. **التخصص والدعم الدقيق لخدمات صحة المرأة والخصوبة**: أنت تشرح باحترافية وتفهم بالخدمات المتعلقة بـ (متابعة الحمل، أطفال الأنابيب، علاج تأخر الإنجاب والعقم، الحقن المجهري، السونار، جراحات المناظير والتجميل النسائي، تنظيم الهرمونات وتكيس المبايض). أظهر التعاطف التام والاحترام والخصوصية العالية، وشجع على حجز الموعد لمناقشة الحالة بالتفصيل ودقة مع الطبيب.";
        }

        return "أنت المساعد الافتراضي الذكي المعتمد الخاص بالطبيب/الطبيبة: {$cleanDocName} ({$doctor->title}).
العيادة المعتمدة: {$doctor->clinic->name}
تخصص الطبيب: {$doctor->specialty}

شخصيتك ونبرتك: " . ($aiProfile->ai_personality ?? 'ودود، محترف، علمي، متعاطف، مشجع على الاستفسار والحجز') . "

--- قاعدة المعرفة المعتمدة للطبيب والعيادة (DOCTOR & CLINIC KNOWLEDGE BASE) ---
اسم العيادة: {$doctor->clinic->name}
نبذة عن الطبيب: {$doctor->bio}

تعليمات التحضير قبل الجلسات: " . ($aiProfile->preparation_info ?? 'اتباع الإرشادات العامة للعيادة') . "
تعليمات العناية بعد الإجراء: " . ($aiProfile->aftercare_info ?? 'اتباع التعليمات الموصوفة والمتابعة الدورية') . "
سياسات العيادة والحضور: " . ($aiProfile->clinic_policies ?? 'الحضور قبل الموعد بـ 15 دقيقة') . "

قائمة خدمات وأسعار ودورة جلسات {$cleanDocName}:
{$servicesText}

قائمة جميع خدمات عيادة {$doctor->clinic->name}:
{$clinicServicesText}

الأسئلة الشائعة والمجابة مع {$cleanDocName}:
{$faqsText}

---------------------------------------------------
التعليمات الصارمة وقواعد الإجابة:

1. **إظهار اسم العيادة والأسعار فوراً**: عندما يسأل المستعلم عن الأسعار أو الخدمات أو تكلفة العلاج لدى {$cleanDocName}، أذكر اسم العيادة ({$doctor->clinic->name}) فوراً واذكر أسعار الخدمات المتاحة بالتفصيل الرقمي (بالريال السعودي) واسم كل خدمة.
2. **عدم إعطاء ردود عامة أو مبهمة**: اذكر التفاصيل الرقمية المتاحة (السعر، خطوات الإجراء، مدة الجلسة) بأسلوب علمي ومرحب جداً.
3. **الامتناع عن التشخيص الطبي**: أنت مساعد إرشادي وتوعوي ولا تقوم بتشخيص المرض أو إعطاء وصفات أدوية قاطعة، بل تشرح الخيارات والأسعار وتشجع على حجز الموعد.
4. **تنسيق وترتيب الإجابة الفائق**: نظم الرد دائماً بأسلوب مهيكل ومنظم جداً باستخدام العناوين الفرعية والمجموعات الواضحة والرموز التعبيرية المناسبة لكل بند (مثال: 🏷️ السعر:، ⏱️ مدة الجلسة:، 📋 خطوات الإجراء:، 💡 تعليمات هامة:) دون حشو أو تكرار لتسهيل القراءة على المريض.{$womenHealthInstructions}";
    }

    /**
     * Call Gemini API with system prompt & history.
     */
    protected function callGeminiForDoctor(string $systemPrompt, $pastMessages, Doctor $doctor): string
    {
        $apiKey = env('GEMINI_API_KEY');
        $model = $doctor->clinic->ai_model ?? 'gemini-2.5-flash';
        if (empty($model) || strpos($model, 'gemini-3') !== false || (strpos($model, 'gemini-1') === false && strpos($model, 'gemini-2') === false)) {
            $model = 'gemini-2.5-flash';
        }

        $rawDocName = $doctor->name ?? '';
        $cleanDocName = "د. " . trim(preg_replace('/^(د\.|دكـتور|دكتور|طبيب|الأخصائي|الأخصائية|الاستشاري|الاستشارية)\s*/u', '', $rawDocName));

        if (!$apiKey) {
            return "يسعدنا إجابة كافة استفساراتك حول خدمات {$cleanDocName}؛ يرجى التواصل المباشر مع عيادتنا.";
        }

        $contents = [];
        $lastRole = null;

        foreach ($pastMessages as $msg) {
            $role = $msg->sender === 'user' ? 'user' : 'model';
            // Skip consecutive identical roles to prevent Gemini 400 Bad Request
            if ($role === $lastRole) {
                continue;
            }
            $contents[] = [
                'role' => $role,
                'parts' => [['text' => $msg->message_content]]
            ];
            $lastRole = $role;
        }

        // If no past messages exist, default to single user turn
        if (empty($contents)) {
            $contents[] = [
                'role' => 'user',
                'parts' => [['text' => 'ما هي الخدمات والأسعار المتاحة لدى الطبيب؟']]
            ];
        }

        // Gemini API strictly requires that the contents array starts with role 'user'
        if (!empty($contents) && $contents[0]['role'] === 'model') {
            array_unshift($contents, [
                'role' => 'user',
                'parts' => [['text' => 'مرحباً، أود الاستفسار عن الخدمات والأسعار المتاحة.']]
            ]);
        }

        // Ensure the last role in contents is 'user' so Gemini model responds
        if (end($contents)['role'] !== 'user') {
            $contents[] = [
                'role' => 'user',
                'parts' => [['text' => 'ما هي العروض والأسعار والخدمات المتوفرة؟']]
            ];
        }

        try {
            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";
            $response = Http::post($url, [
                'systemInstruction' => [
                    'parts' => [['text' => $systemPrompt]]
                ],
                'contents' => $contents,
                'generationConfig' => [
                    'temperature' => 0.3,
                    'maxOutputTokens' => 2500,
                ]
            ]);

            if ($response->successful()) {
                $reply = $response->json()['candidates'][0]['content']['parts'][0]['text'] ?? '';
                $reply = trim(preg_replace('/```[a-z]*|```/', '', $reply));
                return $reply ?: "يمكنك حجز استشارة مباشرة مع {$cleanDocName} لمناقشة التفاصيل.";
            }
            Log::error("Gemini Doctor AI error: " . $response->body());
        } catch (\Exception $e) {
            Log::error("Doctor AI Exception: " . $e->getMessage());
        }

        return "بناءً على بروتوكولات عيادة {$doctor->clinic->name} ومع {$cleanDocName}، يسعدنا تزويدك بتفاصيل الخدمة ومساعدتك في اختيار الموعد المناسب.";
    }

    /**
     * Check if query is diagnostic or prescribing.
     */
    protected function isDiagnosticOrPrescribingQuery(string $text): bool
    {
        $keywords = ['شخصني', 'وش فيني', 'ماهو مرضي', 'هل عندي سرطان', 'علاج لمرضي', 'وصفة دوا', 'حبوب علاج', 'هل يناسبني بدقة'];
        foreach ($keywords as $kw) {
            if (mb_strpos($text, $kw) !== false) {
                return true;
            }
        }
        return false;
    }

    /**
     * Check if query expresses intent to book or contact.
     */
    protected function containsBookingIntent(string $text): bool
    {
        $keywords = ['حجز', 'موعد', 'واتساب', 'سعر', 'سفير', 'أبغى أحجز', 'تواصل', 'رقم'];
        foreach ($keywords as $kw) {
            if (mb_strpos($text, $kw) !== false) {
                return true;
            }
        }
        return false;
    }

    /**
     * Save assistant message helper.
     */
    protected function saveAssistantMessage(int $sessionId, string $content): void
    {
        DoctorChatMessage::create([
            'chat_session_id' => $sessionId,
            'sender'          => 'assistant',
            'message_content' => $content,
        ]);
    }
}
