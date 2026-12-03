<?php

namespace App\Services;

use App\Models\Clinic;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiConsultationService
{
    /**
     * Get AI response from Gemini, Groq, OpenAI, or fallback to local simulator.
     */
    public function getResponse(Clinic $clinic, string $consultationType, array $history, string $currentMessage): string
    {
        $geminiApiKey = env('GEMINI_API_KEY');

        if ($geminiApiKey) {
            try {
                return $this->callGemini($clinic, $consultationType, $history, $currentMessage, $geminiApiKey);
            } catch (\Exception $e) {
                Log::error('Gemini API Error: ' . $e->getMessage());
            }
        }

        return $this->simulateResponse($clinic, $consultationType, $currentMessage);
    }

    /**
     * Call Gemini API.
     */
    protected function callGemini(Clinic $clinic, string $consultationType, array $history, string $currentMessage, string $apiKey): string
    {
        $systemPrompt = $consultationType === 'quick' 
            ? ($clinic->quick_ai_prompt ?? 'أنت مساعد طبي عيادات تقدم إجابات مختصرة جداً ومباشرة وسهلة الفهم.')
            : ($clinic->smart_ai_prompt ?? 'أنت استشاري طبي للعيادة تسأل المريض وتجيب بذكاء وتفصيل وتستخدم لغة بسيطة وسهلة الفهم.');

        $contents = [];
        // Format history for Gemini (roles: user, model)
        foreach ($history as $msg) {
            $contents[] = [
                'role' => $msg['sender'] === 'user' ? 'user' : 'model',
                'parts' => [
                    ['text' => $msg['message_content']]
                ]
            ];
        }

        // Add current message
        $contents[] = [
            'role' => 'user',
            'parts' => [
                ['text' => $currentMessage]
            ]
        ];

        // Ensure the model is a valid Gemini model. Fallback to gemini-2.5-flash if invalid.
        $model = $clinic->ai_model ?? env('GEMINI_MODEL', 'gemini-2.5-flash');
        if (empty($model) || strpos($model, 'gemini-3') !== false || (strpos($model, 'gemini-1') === false && strpos($model, 'gemini-2') === false)) {
            $model = env('GEMINI_MODEL', 'gemini-2.5-flash');
        }

        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->post($url, [
            'contents' => $contents,
            'systemInstruction' => [
                'parts' => [
                    ['text' => $systemPrompt]
                ]
            ],
            'generationConfig' => [
                'maxOutputTokens' => $consultationType === 'quick' ? 600 : 1000,
                'temperature' => (float) ($clinic->ai_temperature ?? 0.7),
            ]
        ]);

        if ($response->successful()) {
            $data = $response->json();
            return $data['candidates'][0]['content']['parts'][0]['text'] ?? 'حدث خطأ في جلب الرد.';
        }

        throw new \Exception('Failed response from Gemini API: ' . $response->body());
    }

    /**
     * Call Gemini API directly with a single prompt.
     */
    protected function callGeminiDirect(string $prompt, string $apiKey, float $temperature = 0.5, ?string $model = null): string
    {
        if (empty($model) || strpos($model, 'gemini-3') !== false || (strpos($model, 'gemini-1') === false && strpos($model, 'gemini-2') === false)) {
            $model = env('GEMINI_MODEL', 'gemini-2.5-flash');
        }
        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->post($url, [
            'contents' => [
                [
                    'role' => 'user',
                    'parts' => [
                        ['text' => $prompt]
                    ]
                ]
            ],
            'generationConfig' => [
                'temperature' => $temperature,
            ]
        ]);

        if ($response->successful()) {
            $data = $response->json();
            return $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
        }

        throw new \Exception('Failed response from Gemini API: ' . $response->body());
    }

    /**
     * Simulate Response locally when API Key is missing.
     */
    protected function simulateResponse(Clinic $clinic, string $consultationType, string $message): string
    {
        $messageLower = mb_strtolower($message, 'UTF-8');
        $isDental = (strpos($clinic->slug, 'dental') !== false) || (strpos($clinic->name, 'أسنان') !== false);

        if ($isDental) {
            return $this->generateDentalMock($consultationType, $messageLower);
        } else {
            return $this->generateDermatologyMock($consultationType, $messageLower);
        }
    }

    protected function generateDentalMock(string $consultationType, string $msg): string
    {
        $isQuick = $consultationType === 'quick';

        if ($this->containsKeywords($msg, ['ألم', 'وجع', 'يؤلم', 'سوس', 'تسوس'])) {
            if ($isQuick) {
                return 'عليك بالمضمضة بماء دافئ وملح واستخدام مسكن مؤقت، مع حجز موعد فحص فوري لعلاج التسوس أو العصب.';
            }
            return 'يظهر أنك تعاني من ألم قد يكون سببه تسوس عميق أو تهيج في العصب. يُنصح بالمضمضة بماء دافئ وملح وتجنب المشروبات الباردة جداً أو الساخنة، مع تناول مسكن للألم بشكل مؤقت. هل الألم مستمر طوال اليوم أم يزداد عند مضغ الطعام فقط؟';
        }

        if ($this->containsKeywords($msg, ['تنظيف', 'تبييض', 'جير', 'اصفرار'])) {
            if ($isQuick) {
                return 'نوفر تبييض الأسنان وإزالة التراكمات الجيرية بأحدث أجهزة التبريد والموجات فوق الصوتية لحماية اللثة.';
            }
            return 'للحصول على ابتسامة مشرقة، نقدم خدمات إزالة الجير بالموجات فوق الصوتية وتبييض الأسنان بالليزر أو القوالب المنزلية. الإجراء آمن تماماً للثة ومينا الأسنان. هل ترغب في تبييض فوري داخل العيادة أم تفضل العلاج المنزلي؟';
        }

        if ($this->containsKeywords($msg, ['تقويم', 'إعوجاج', 'تعديل'])) {
            if ($isQuick) {
                return 'نقدم تقويم الأسنان المعدني والشفاف (الإنفزلاين)، وتعتمد الخطة العلاجية والمدة على الفحص السريري والأشعة.';
            }
            return 'نقدم خيارات التقويم المتنوعة بما فيها التقويم المعدني التقليدي والتقويم الشفاف الحديث (Invisalign). تعتمد فترة العلاج المناسبة على حالة الفكين والأسنان. هل سبق لك إجراء أشعة بانورامية للأسنان مؤخراً؟';
        }

        if ($this->containsKeywords($msg, ['زراعة', 'تركيب', 'خلع'])) {
            if ($isQuick) {
                return 'نتميز بزراعة الأسنان الرقمية الفورية باستخدام غرسات تيتانيوم ألمانية وبأحدث التقنيات بدون ألم.';
            }
            return 'نعوض الأسنان المفقودة بزراعة التيتانيوم الألمانية عالية الجودة وتحت تخدير موضعي بدون ألم تماماً. هل السن المفقود في الفك العلوي أم السفلي، وهل تم خلعه حديثاً؟';
        }

        // Default Dental response
        if ($isQuick) {
            return 'مرحباً بك في عيادة الأسنان المتقدمة. كيف يمكن لمستشارنا مساعدتك اليوم باختصار؟';
        }
        return 'مرحباً بك في عيادة الأسنان المتقدمة. نحن هنا لتقديم أفضل مستويات العناية بصحة فمك وأسنانك. هل تود الاستفسار عن خدمات التبييض والتقويم، أم أنك تعاني من ألم وتحتاج لاستشارة طارئة؟';
    }

    protected function generateDermatologyMock(string $consultationType, string $msg): string
    {
        $isQuick = $consultationType === 'quick';

        if ($this->containsKeywords($msg, ['حب الشباب', 'حبوب', 'بثور', 'أثر', 'ندوب'])) {
            if ($isQuick) {
                return 'نعالج حب الشباب بكريمات موضعية، مضادات حيوية، أو بالليزر والتقشير للتخلص نهائياً من الندوب.';
            }
            return 'علاج حب الشباب يتطلب تشخيص نوع الحبوب (التهابية أو زوان). نستخدم علاجات موضعية أو فموية، بالإضافة لجلسات التقشير الكيميائي وليزر الفراكشنال للتخلص من آثار الندبات. هل بشرتك دهنية وهل تستخدم غسولاً يومياً حالياً؟';
        }

        if ($this->containsKeywords($msg, ['ليزر', 'شعر', 'إزالة'])) {
            if ($isQuick) {
                return 'نستخدم أحدث أجهزة الليزر المزودة بأنظمة تبريد ذكية ومناسبة لجميع أنواع البشرة لإزالة الشعر بأمان.';
            }
            return 'نوفر جلسات إزالة الشعر بالليزر بأحدث أجهزة (جنتل برو/ديكا) المزودة بتبريد فائق لحماية البشرة وضمان الفعالية لكافة أنواع الشعر. كم جلسة قمت بإجرائها سابقاً وهل تعانين من اضطرابات هرمونية؟';
        }

        if ($this->containsKeywords($msg, ['تساقط', 'صلع', 'شعر', 'فراغات'])) {
            if ($isQuick) {
                return 'نعالج تساقط الشعر بجلسات البلازما الغنية بالصفائح (PRP)، الميزوثيرابي، وتحديد المكملات اللازمة بالفحص.';
            }
            return 'علاج تساقط الشعر يبدأ بفحص الدم للتأكد من مستويات الحديد وفيتامين د. نطبق بروتوكولات علاجية تشمل حقن البلازما والميزوثيرابي لتحفيز البصيلات. منذ متى تلاحظ تساقط الشعر بشكل مكثف؟';
        }

        if ($this->containsKeywords($msg, ['نضارة', 'تقشير', 'فيلر', 'بوتوكس', 'تجاعيد'])) {
            if ($isQuick) {
                return 'نوفر تقنيات حقن البوتوكس للتجاعيد، الفيلر للتعبئة، وتقشير الوجه لاستعادة النضارة الفورية للبشرة.';
            }
            return 'نساعدك على استعادة نضارة البشرة عبر باقة من التقنيات تشمل البوتوكس لعلاج تجاعيد الجبهة وحول العين، الفيلر لتعبئة الخدود والشفايف، والتقشير الكربوني. ما هي المنطقة أو المشكلة التي ترغب بالتركيز عليها؟';
        }

        // Default Dermatology response
        if ($isQuick) {
            return 'مرحباً بك في عيادة الجلدية والتجميل. نسعد بالإجابة عن استفساراتك الجلدية والتجميلية باختصار.';
        }
        return 'مرحباً بك في عيادة الجلدية والتجميل. نحن هنا لمساعدتك في الحصول على بشرة صحية وشعر قوي. هل ترغب في الاستفسار عن علاجات حب الشباب والنضارة، أم حجز جلسات الليزر وإزالة الشعر؟';
    }

    protected function containsKeywords(string $subject, array $keywords): bool
    {
        foreach ($keywords as $keyword) {
            if (strpos($subject, $keyword) !== false) {
                return true;
            }
        }
        return false;
    }

    /**
     * Generate 10 medical diagnostic questions via Gemini API.
     */
    public function generateExpertQuestions(Clinic $clinic, string $complaint, string $description): array
    {
        $prompt = "أنت طبيب استشاري خبير ومساعد طبي ذكي رفيع المستوى في عيادة متخصصة.
تخصص العيادة: {$clinic->name}
الشكوى الطبية للمريض: {$complaint}
الوصف الذي قدمه المريض: {$description}

بصفتك طبيباً استشارياً أولاً، قم بتوليد 10 أسئلة تشخيصية سريرية للمريض لجمع تفاصيل سريرية بالغة الأهمية تساعد الطبيب في التشخيص.

التعليمات الهامة جداً للأسئلة لضمان جودة عالية:
1. الارتباط الوثيق بالحالة: يجب أن تكون جميع الأسئلة متعلقة تماماً وبشكل حصري بالشكوى والوصف وتخصص العيادة المذكور أعلاه. لا تسأل أبداً عن أعراض أو جوانب عامة غير مرتبطة بالحالة (مثل السؤال عن التعب، أو الخمول، أو النوم، أو الأكل) ما لم تكن الشكوى والوصف يستدعيان ذلك مباشرة (مثلاً: مشاكل الأسنان تستدعي السؤال عن الأكل، بينما حب الشباب ومشاكل البشرة لا علاقة لها بالتعب أو النوم).
2. السهولة والوضوح البالغ: استخدم لغة عربية مبسطة وسهلة الفهم للمريض العادي (لهجة بيضاء مفهومة بالسعودية والخليج)، وتجنب تماماً المصطلحات الطبية المعقدة أو اللاتينية.
3. أسئلة قصيرة ومباشرة: كل سؤال يجب أن يستفسر عن شيء واحد محدد وبسيط.
4. التدرج الطبي المنهجي (OLD CARTS) الملائم للحالة:
   - الأسئلة 1-3 (الظهور والموقع والمدة): متى بدأت المشكلة؟ أين تقع بالضبط؟ وكم تستمر؟
   - الأسئلة 4-6 (طبيعة الأعراض ومثيراتها): وصف الأعراض، والعوامل التي تزيدها أو تخففها (مثال للجلدية: التعرض للشمس، الصابون، نوع الغسول. مثال للأسنان: المشروبات الباردة/الحارة، المضغ).
   - الأسئلة 7-8 (الأعراض المصاحبة ذات الصلة): الأعراض الأخرى المرافقة للمشكلة تحديداً (مثال للجلدية: حكة، قشور، احمرار. مثال للأسنان: نزيف، تورم لثة).
   - السؤال 9 (التاريخ المرضي المباشر): هل تستخدم علاجات أو أدوية أو كريمات معينة لهذه المشكلة حالياً؟ وهل تعاني من أمراض مزمنة ذات صلة؟
   - السؤال 10 (التأثير وشدة الألم): مدى تأثير هذه المشكلة المحددة على راحتك ويومك، وشدتها.

أرجع المخرج بصيغة JSON Array فقط كقائمة من النصوص، مثال:
[\"سؤال 1\", \"سؤال 2\"]
ملاحظة هامة جداً: لا تضع أي مقدمات أو خاتمة أو علامات markdown (مثل ```json)؛ أرجع فقط كود الـ JSON الصالح.";

        $geminiApiKey = env('GEMINI_API_KEY');
        if ($geminiApiKey) {
            try {
                $content = $this->callGeminiDirect($prompt, $geminiApiKey, 0.4, $clinic->ai_model);
                $content = preg_replace('/```json|```/', '', $content);
                $content = trim($content);
                $questions = json_decode($content, true);
                if (is_array($questions) && count($questions) >= 5) {
                    return array_slice($questions, 0, 10);
                }
            } catch (\Exception $e) {
                Log::error('Failed generating expert questions via Gemini: ' . $e->getMessage());
            }
        }

        return $this->getFallbackQuestions($clinic);
    }

    /**
     * Get fallback questions based on clinic specialty.
     */
    protected function getFallbackQuestions(Clinic $clinic): array
    {
        $name = mb_strtolower($clinic->name, 'UTF-8');
        $slug = mb_strtolower($clinic->slug, 'UTF-8');

        // Gynecology / Obstetrics / Women
        if (strpos($slug, 'women') !== false || strpos($slug, 'obs') !== false || strpos($name, 'نساء') !== false || strpos($name, 'ولادة') !== false || strpos($name, 'مرأة') !== false || strpos($name, 'امراض نساء') !== false) {
            return [
                "متى كان تاريخ أول يوم لآخر دورة شهرية لكِ بالتفصيل؟",
                "هل تعانين من آلام أسفل البطن أو منطقة الحوض، وما هي طبيعتها؟",
                "هل هناك أي إفرازات غير طبيعية، حكة، أو نزيف غير معتاد؟",
                "هل هناك احتمالية لوجود حمل حالياً، أو هل قمتِ بإجراء فحص حمل منزلي مؤخراً؟",
                "هل الدورة الشهرية منتظمة لديكِ بشكل عام، وكم مدتها؟",
                "هل يصاحب الأعراض شعور بالغثيان، الإرهاق، أو ارتفاع درجة الحرارة؟",
                "هل تم تشخيصكِ سابقاً بأي مشاكل في الرحم أو المبايض (مثل التكيسات أو الألياف)؟",
                "هل تتناولين أي أدوية هرمونية أو موانع حمل حالياً؟",
                "هل سبق لكِ الحمل أو الولادة، وهل واجهتِ مضاعفات سابقة؟",
                "ما هو أكثر عارض يقلقكِ حالياً وتودين منا التركيز عليه لفحص الطبيب؟"
            ];
        }

        // Dental
        if (strpos($slug, 'dental') !== false || strpos($name, 'أسنان') !== false || strpos($name, 'اسنان') !== false || strpos($name, 'فم') !== false) {
            return [
                "هل الألم مستمر طوال الوقت أم يروح ويجي؟",
                "هل يزيد الوجع مع الأشياء الباردة، الحارة، أو السكريات؟",
                "هل تحس بألم وضغط عند العض على السن؟",
                "هل فيه أي انتفاخ أو تورم في اللثة أو الخد؟",
                "هل تلاحظ دم ينزل من اللثة عند تنظيف الأسنان? ",
                "هل تحس بنبض أو ألم يزيد لما تنسدح للنوم؟",
                "من متى تشتكي من هذه الأعراض؟",
                "هل سويت علاج عصب أو حشوة في هذا السن قبل كذا؟",
                "هل أسنانك حساسة بشكل عام؟",
                "هل أخذت مسكن ألم، وهل خفف الوجع؟"
            ];
        }

        // Dermatology / Aesthetics
        if (strpos($slug, 'derma') !== false || strpos($name, 'جلد') !== false || strpos($name, 'تجميل') !== false || strpos($name, 'بشرة') !== false || strpos($slug, 'lumi') !== false || strpos($name, 'لومي') !== false) {
            return [
                "كيف شكل المشكلة في بشرتك (احمرار، حبوب، تقشر، بقع، أم جفاف)؟",
                "هل تحس بحكة، ألم، أو حرارة في نفس المكان؟",
                "في أي مكان من جسمك بدأت المشكلة، وهل انتشرت؟",
                "من متى ظهرت هذي الأعراض أول مرة؟",
                "هل استخدمت كريمات، مكياج، أو صابون جديد مؤخراً؟",
                "هل أحد في عائلتك عنده أكزيما، صدفية، أو حساسية جلدية؟",
                "هل تزيد المشكلة مع الشمس، الحرارة، أو أكل معين؟",
                "هل تعاني من تساقط شعر أو ضعف في الأظافر؟",
                "هل سويت تقشير، ليزر، أو حقن تجميلي قريب؟",
                "وش نوع الغسول والمرطب اللي تستخدمه حالياً؟"
            ];
        }

        // Generic fallback
        return [
            "ما هي شدة الأعراض التي تشعر بها من 1 إلى 10؟",
            "متى بدأت هذه المشكلة بالتحديد؟",
            "هل تشعر بأي أعراض أخرى مرافقة مثل الحرارة أو الدوار؟",
            "هل يتأثر الألم بنوع معين من الأطعمة أو الحركة؟",
            "هل تناولت أي أدوية أو مسكنات لتخفيف هذه الحالة؟",
            "هل تعاني من أي أمراض مزمنة كالسكر أو الضغط؟",
            "هل خضعت لأي جراحات سابقة في هذه المنطقة؟",
            "هل هناك تاريخ عائلي مشابه لهذه الأعراض؟",
            "هل يزداد هذا الشعور سوءاً في أوقات معينة من اليوم؟",
            "ما هي توقعاتك أو مخاوفك الكبرى من هذه الاستشارة؟"
        ];
    }

    /**
     * Generate AI diagnostic summary from Patient Q&A Pairs.
     */
    public function generateExpertReportSummary(Clinic $clinic, array $qaPairs): string
    {
        $data = $this->generateExpertReportSummaryData($clinic, $qaPairs);
        $summaryText = "ملخص الحالة:\n• " . implode("\n• ", $data['condition_summary'] ?? []) . "\n\n";
        if (!empty($data['critical_flags'])) {
            $summaryText .= "ملاحظات سريرية:\n• " . implode("\n• ", $data['critical_flags']) . "\n\n";
        }
        if (!empty($data['recommendations'])) {
            $summaryText .= "التوصيات الطبية:\n• " . implode("\n• ", $data['recommendations']);
        }
        return $summaryText;
    }

    /**
     * Generate structured AI diagnostic summary data from Patient Q&A Pairs.
     */
    public function generateExpertReportSummaryData(Clinic $clinic, array $qaPairs): array
    {
        $formattedQA = '';
        foreach ($qaPairs as $index => $pair) {
            $num = $index + 1;
            $formattedQA .= "س{$num}: {$pair['question']}\nج{$num}: {$pair['answer']}\n\n";
        }

        $prompt = "أنت استشاري طبي ذكاء اصطناعي مساعد في عيادة: {$clinic->name}.
إليك الأسئلة التشخيصية التي طرحت على المريض وإجاباته عليها:
{$formattedQA}

بناءً على هذه المدخلات، صغ تقريراً تشخيصياً أولياً احترافياً وموجهاً للأطباء.
يجب أن تعيد المخرج بصيغة JSON فقط بالهيكل التالي، مع كتابة النقاط كقوائم نصوص قصيرة ومحددة (Bullet Points):

{
  \"condition_summary\": [
    \"نقطة 1: تشخيص مبدئي للحالة بناءً على الأعراض المدخلة.\",
    \"نقطة 2: طبيعة الأعراض ومدتها ومحفزاتها.\"
  ],
  \"critical_flags\": [
    \"ملاحظة هامة أو تحذير يجب أن ينتبه له الطبيب المعالج.\",
    \"علامة سريرية تتطلب فحصاً مباشراً.\"
  ],
  \"recommendations\": [
    \"توصية 1: الفحوصات الطبية أو التحاليل المخبرية المقترحة (مثل فحص الحديد، فيتامين د، TSH).\",
    \"توصية 2: الخطة العلاجية والجلسات المبدئية الموصى بها في المجمع.\"
  ]
}

ملاحظة هامة جداً: أرجع فقط كود JSON الصالح بدون أي مقدمات أو خاتمة أو علامات markdown (مثل ```json).";

        $geminiApiKey = env('GEMINI_API_KEY');
        if ($geminiApiKey) {
            try {
                $content = $this->callGeminiDirect($prompt, $geminiApiKey, 0.4, $clinic->ai_model);
                $content = preg_replace('/```json|```/', '', $content);
                $content = trim($content);
                $data = json_decode($content, true);
                if (is_array($data) && isset($data['condition_summary']) && is_array($data['condition_summary'])) {
                    return $data;
                }
            } catch (\Exception $e) {
                Log::error('Failed generating expert summary data via Gemini: ' . $e->getMessage());
            }
        }

        return [
            'condition_summary' => [
                'بناءً على إجابات المريض المحددة، تم تسجيل الأعراض وإحالتها للفحص الطبي المباشر.'
            ],
            'critical_flags' => [
                'يرجى التأكد من التاريخ المرضي والفحص السريري المباشر لدى الاستشاري المختص.'
            ],
            'recommendations' => [
                'إجراء الفحوصات الطبية الأولية المطلوبة وتحديد الخطة العلاجية المناسبة بالعيادة.'
            ]
        ];
    }

    /**
     * Automatically generate expert AI consultation prompts for a clinic using Gemini AI.
     */
    public function generatePromptsForClinic(array $details): array
    {
        $clinicName = $details['name'] ?? 'العيادة الطبية';
        $clinicTypes = $details['clinic_types'] ?? ['beauty'];
        if (is_string($clinicTypes)) {
            $clinicTypes = array_map('trim', explode(',', $clinicTypes));
        }

        $typeLabels = [];
        foreach ($clinicTypes as $t) {
            if ($t === 'beauty') $typeLabels[] = 'جلدية وتجميل ويزر';
            else if ($t === 'dental') $typeLabels[] = 'طب وجراحة وتجميل الأسنان';
            else if ($t === 'womans_health') $typeLabels[] = 'صحة المرأة والخصوبة ومتابعة الحمل';
            else $typeLabels[] = $t;
        }
        $typesFormatted = implode(' و ', $typeLabels);

        $prompt = "أنت خبير مهندس تعليمات أنظمة الذكاء الاصطناعي الطبية المتقدمة (Medical AI System Prompt Engineer).
المطلوب منك إعداد وصياغة توجيهات وحزمة تعليمات (System Prompts) لربط وتوجيه محرك الشات الطبي الذكي لعيادة ذات البيانات التالية:
- اسم العيادة: {$clinicName}
- تخصصات ونوع العيادة: {$typesFormatted}

يجب أن تقوم بتوليد وتنسيق المخرجات بصيغة JSON نقية ومقبولة فقط، وتحتوي على الحقلين التاليين:

1. \"quick_ai_prompt\": توجيه ونظام عمل \"الاستشارة الموجزة السريعة\" (Quick Consultation Prompt):
   - يحدد شخصية البوت، الترحيب الودود المخصص باسم العيادة ({$clinicName})، أسلوب الرد المختصر والمباشر (في حدود 2-4 جمل)، والتركيز على تقديم مساعدة أولية سريعة وطرح سؤال ذكي لحجز موعد أو استفسار المريض.

2. \"smart_ai_prompt\": توجيه ونظام عمل \"الاستشارة الطبية المفصلة والتشخيص الذكي\" (Smart Medical Consultation Prompt):
   - دليل واستراتيجية سريرية متقدمة وشاملة لنموذج الذكاء الاصطناعي.
   - يوجه الموديل للتفاعل كاستشاري خبير في عيادة ({$clinicName}) للتخصصات التالية: ({$typesFormatted}).
   - يحدد كيفية طرح أسئلة تشخيصية تفاعلية منظمّة (الأعراض، مدة الشكوى، التاريخ المرضي).
   - تقديم نصائح وإرشادات طبية توعوية دقيقة بحسب التخصص.
   - بروتوكول حث المريض على حجز الموعد مع أطباء العيادة والتعامل مع الحالات الطارئة (Red Flags) بالتنبيه للتواصل المباشر فوراً.

ملاحظة حاسمة: يجب إعادة المخرجات ككائن JSON فقط بالشكل التالي، وبدون استخدام أي أوساط أو Markdown Code Fences (مثل ```json):

{
  \"quick_ai_prompt\": \"...التوجيه السريع المكتوب بالكامل...\",
  \"smart_ai_prompt\": \"...التوجيه السريري المفصل المكتوب بالكامل...\"
}";

        $geminiApiKey = env('GEMINI_API_KEY');
        if ($geminiApiKey) {
            try {
                $model = $details['ai_model'] ?? 'gemini-2.5-flash';
                $content = $this->callGeminiDirect($prompt, $geminiApiKey, 0.7, $model);
                $content = preg_replace('/```json|```/', '', $content);
                $content = trim($content);
                $data = json_decode($content, true);
                if (is_array($data) && !empty($data['quick_ai_prompt']) && !empty($data['smart_ai_prompt'])) {
                    return $data;
                }
            } catch (\Exception $e) {
                Log::error('Failed generating AI prompts via Gemini: ' . $e->getMessage());
            }
        }

        return $this->generateFallbackPrompts($clinicName, $typesFormatted, $clinicTypes);
    }

    /**
     * Fallback expert prompt generator.
     */
    protected function generateFallbackPrompts(string $clinicName, string $typesFormatted, array $clinicTypes): array
    {
        $hasDental = in_array('dental', $clinicTypes);
        $hasBeauty = in_array('beauty', $clinicTypes);
        $hasWomen  = in_array('womans_health', $clinicTypes);

        $specialtyDetails = [];
        if ($hasBeauty) $specialtyDetails[] = 'العناية بالبشرة، التجميل، حقن الفيلر والبوتوكس، والعلاج بالليزر';
        if ($hasDental) $specialtyDetails[] = 'علاجات وتقويم وزراعة الأسنان وتصميم الابتسامة الشاملة';
        if ($hasWomen)  $specialtyDetails[] = 'صحة المرأة، أطفال الأنابيب، متابعة الحمل وعلاجات الخصوبة المتقدمة';
        $specialtyText = implode(' و ', $specialtyDetails);

        $quickPrompt = "أنت المساعد الطبي الذكي لـ ({$clinicName})، المتخصص في ({$typesFormatted}).
دورك تقديم إجابات موجزة جداً، مباشرة، وودودة في حدود 2 إلى 3 جمل. رحب بالمريض باسم العيادة، أجب على استفساره الأساسي بوضوح، واسأله عما إذا كان يود حجز موعد كشف أو استشارة مع أطبائنا المتخصصين.";

        $smartPrompt = "أنت المستشار الطبي السريري الذكي لـ ({$clinicName}). 
التخصصات المتاحة بالعيادة: {$specialtyText}.

بروتوكول التعامل والاستشارة الطبية:
1. الترحيب والتعاطف: رحب بالمريض بأسلوب دافئ ومحترف باسم ({$clinicName}).
2. التحليل السريري الهادف: اسأل المريض عن الأعراض الدقيقة، مدتها، ومستوى الإزعاج أو الألم، واطلب منه توضيح تاريخه الطبي إن لزم الأمر.
3. التوعية والإرشاد: قدم معلومات صحية دقيقة ومبسطة بناءً على خدماتنا في ({$specialtyText}).
4. الحث على الزيارة الطبية: وضح أهمية الفحص السريري الدقيق بالعيادة واعرض على المريض حجز موعد مباشر مع كادرنا الطبي المختص.
5. تنبيه الحالات الطارئة: في حال وجود أعراض حادة أو طارئة، وجه المريض فوراً لزيارة العيادة أو أقرب طوارئ.";

        return [
            'quick_ai_prompt' => $quickPrompt,
            'smart_ai_prompt' => $smartPrompt,
        ];
    }
}
