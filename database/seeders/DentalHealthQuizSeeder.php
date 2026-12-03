<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Clinic;
use App\Models\DentalQuiz;
use App\Models\DentalQuizQuestion;

class DentalHealthQuizSeeder extends Seeder
{
    public function run(): void
    {
        $clinics = Clinic::where('clinic_type', 'dental')->get();

        if ($clinics->isEmpty()) {
            $clinics = Clinic::all();
        }

        foreach ($clinics as $clinic) {
            $quiz = DentalQuiz::updateOrCreate(
                ['clinic_id' => $clinic->id, 'title' => 'اختبر معلوماتك عن صحة أسنانك 🧪'],
                [
                    'description' => 'اختبار سريع من 10 أسئلة يساعدك على معرفة مدى معرفتك بأساسيات العناية بالأسنان.',
                    'active'      => true,
                ]
            );

            $questionsData = [
                [
                    'question' => 'كم مرة يُنصح بتنظيف الأسنان بالفرشاة يومياً؟',
                    'category' => 'oral_hygiene',
                    'difficulty' => 'easy',
                    'options' => ['مرة واحدة', 'مرتان يومياً', 'أربع مرات', 'مرة واحدة أسبوعياً'],
                    'correct_answer' => 'مرتان يومياً',
                    'explanation' => 'تنظيف الأسنان مرتين يومياً (صباحاً وقبل النوم) يساعد على إزالة الطبقة الجرثومية (البلاك) وحماية المينا.',
                    'sort_order' => 1,
                ],
                [
                    'question' => 'ما هي المدة الموصى بها علمياً لكل جلسة تنظيف بالفرشاة؟',
                    'category' => 'brushing_duration',
                    'difficulty' => 'easy',
                    'options' => ['30 ثانية', 'دقيقة واحدة', 'دقيقتان', 'خمس دقائق'],
                    'correct_answer' => 'دقيقتان',
                    'explanation' => 'قضاء دقيقتين كاملتين يضمن الوصول لكافة أسطح الأسنان الأمامية والخلفية والداخليـة بشكل كافٍ.',
                    'sort_order' => 2,
                ],
                [
                    'question' => 'ما هي الأداة الموصى بها لتنظيف الفراغات بين الأسنان التي لا تصلها الفرشاة؟',
                    'category' => 'flossing',
                    'difficulty' => 'medium',
                    'options' => ['عود الخشب التقليدي', 'الخيط الطبي أو الخيط المائي', 'المضمضة فقط', 'مسواك سميك'],
                    'correct_answer' => 'الخيط الطبي أو الخيط المائي',
                    'explanation' => 'استخدام الخيط الطبي أو الخيط المائي المائي يومياً يزيل بقايا الطعام والبلاك بين الأسنان ويحمي اللثة من التهابات الجذور.',
                    'sort_order' => 3,
                ],
                [
                    'question' => 'كم مرة يجب استبدال فرشاة الأسنان كحد أقصى؟',
                    'category' => 'toothbrush_replacement',
                    'difficulty' => 'easy',
                    'options' => ['كل شهرين إلى 3 أشهر', 'كل سنة', 'عندما تتغير ألوان المقبض فقط', 'لا داعي لتبديلها'],
                    'correct_answer' => 'كل شهرين إلى 3 أشهر',
                    'explanation' => 'تلف شعيرات الفرشاة يجعلها أقل فاعلية وقد تراكم البكتيريا، لذا يُنصح باستبدالها كل 3 أشهر أو بعد التعافي من المرض.',
                    'sort_order' => 4,
                ],
                [
                    'question' => 'ما الدور الأساسي لمادة الفلورايد في معجون الأسنان؟',
                    'category' => 'fluoride',
                    'difficulty' => 'medium',
                    'options' => ['تبييض الفوري', 'تقوية المينا والمساعدة على الوقاية من التسوس', 'إعطاء طعم حلو فقط', 'تعطير الفم لمدة يومين'],
                    'correct_answer' => 'تقوية المينا والمساعدة على الوقاية من التسوس',
                    'explanation' => 'مادة الفلورايد تعيد معدنة طبقة المينا الخارجية وتجعلها أكثر مقاومة للأحماض التي تفرزها البكتيريا.',
                    'sort_order' => 5,
                ],
                [
                    'question' => 'كيف تؤثر الأطعمة والمشروبات السكرية على صحة الأسنان؟',
                    'category' => 'sugar_and_decay',
                    'difficulty' => 'easy',
                    'options' => ['لا تؤثر نهائياً', 'تتغذى البكتيريا على السكر وتفرز أحماضاً تسبب التسوس', 'تقوي الأسنان وتزيد صلابتها', 'تبيض الأسنان تلقائياً'],
                    'correct_answer' => 'تتغذى البكتيريا على السكر وتفرز أحماضاً تسبب التسوس',
                    'explanation' => 'تتفاعل بكتيريا الفم مع السكريات لإنتاج الأحماض التي تهاجم طبقة المينا وتؤدي لظهور التجاويف والتسوس.',
                    'sort_order' => 6,
                ],
                [
                    'question' => 'كم مرة يُفضل زيارة طبيب الأسنان للفحص الدوري والتنظيف الاحترافي؟',
                    'category' => 'checkups',
                    'difficulty' => 'medium',
                    'options' => ['مرة كل 6 أشهر', 'مرة كل 5 سنوات', 'عند الشعور بألم شديد فقط', 'مرة في العمر'],
                    'correct_answer' => 'مرة كل 6 أشهر',
                    'explanation' => 'الفحص الدوري كل 6 أشهر يكتشف المشاكل في بداياتها قبل تفاقمها ويضمن إزالة التكلسات الجيرية الصعبة.',
                    'sort_order' => 7,
                ],
                [
                    'question' => 'ما هو المؤشر الأبرز لحدوث التهابات مبكرة في اللثة؟',
                    'category' => 'gum_care',
                    'difficulty' => 'medium',
                    'options' => ['تغير لون اللثة لنصاعة البياض', 'نزيف اللثة أثناء التنظيف بالفرشاة', 'زيادة طول الأسنان فجأة', 'عدم الشعور باللثة'],
                    'correct_answer' => 'نزيف اللثة أثناء التنظيف بالفرشاة',
                    'explanation' => 'نزيف اللثة أو احمرارها دليل على وجود البلاك المترسب وتراكم البكتيريا، ويتطلب العناية والتنظيف الطبي.',
                    'sort_order' => 8,
                ],
                [
                    'question' => 'ما الدور الصحيح لغسول الفم (المضمضة) في روتين العناية؟',
                    'category' => 'mouthwash',
                    'difficulty' => 'medium',
                    'options' => ['بديل كامل عن الفرشاة والخيط', 'مكمل إضافي لإنعاش الفم والحد من البكتيريا', 'يُستخدم مرتين بالدقيقة', 'يمنع التسوس 100% بدون فرشاة'],
                    'correct_answer' => 'مكمل إضافي لإنعاش الفم والحد من البكتيريا',
                    'explanation' => 'غسول الفم مكمل ممتاز للفرشاة والخيط ويساعد على تقليل البكتيريا وإنعاش النفس، لكنه لا يستبدل التنظيف الميكانيكي بالفرشاة.',
                    'sort_order' => 9,
                ],
                [
                    'question' => 'متى يوصى بالبدء بالعناية بأسنان الطفل وتطبيق الفرشاة؟',
                    'category' => 'children_oral_care',
                    'difficulty' => 'easy',
                    'options' => ['عند ظهور أول سن لبني', 'عند بلوغ 10 سنوات', 'عند تبديل الأسنان بالكامل', 'عند دخول المدرسة'],
                    'correct_answer' => 'عند ظهور أول سن لبني',
                    'explanation' => 'تبدأ العناية بفم الطفل منذ ظهور أول سن لبني باستخدام مسحة رطبة أو فرشاة أطفال مخصصة لحماية الأسنان المبكرة.',
                    'sort_order' => 10,
                ],
            ];

            foreach ($questionsData as $q) {
                DentalQuizQuestion::updateOrCreate(
                    ['quiz_id' => $quiz->id, 'sort_order' => $q['sort_order']],
                    [
                        'question'       => $q['question'],
                        'category'       => $q['category'],
                        'difficulty'     => $q['difficulty'],
                        'options'        => $q['options'],
                        'correct_answer' => $q['correct_answer'],
                        'explanation'    => $q['explanation'],
                        'active'         => true,
                    ]
                );
            }
        }
    }
}
