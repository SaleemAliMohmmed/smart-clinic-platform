import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import ClinicLayout from '@/Layouts/ClinicLayout';
import QuizProgress from '@/Components/DentalQuiz/QuizProgress';
import QuizQuestion from '@/Components/DentalQuiz/QuizQuestion';
import ResultScreen from '@/Components/DentalQuiz/ResultScreen';
import ReportLeadModal from '@/Components/DentalQuiz/ReportLeadModal';
import DoctorAIChatDrawer from '@/Components/DoctorAI/DoctorAIChatDrawer';

export default function DentalTreatmentFinderPage({ clinic, session, doctors, services }) {
    const [step, setStep] = useState('hero'); // 'hero' | 'quiz' | 'analyzing' | 'results'
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [answers, setAnswers] = useState({
        concerns: [],
        goal: [],
        experience: [],
        pain: [],
        preference: [],
    });
    const [recommendations, setRecommendations] = useState([]);
    const [showLeadModal, setShowLeadModal] = useState(false);
    const [preselectedService, setPreselectedService] = useState('');
    
    // Doctor AI Chat Drawer state
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const primaryColor = clinic.primary_color || '#0891b2';

    // 5 Quiz Questions Definition
    const questions = [
        {
            key: 'concerns',
            title: 'ما الذي ترغبين في تحسينه في ابتسامتك؟ 🦷',
            subtitle: 'يمكنك اختيار أكثر من نقطة تهمك.',
            isMulti: true,
            options: [
                { value: 'اصفرار الأسنان', label: 'اصفرار وتصبغات الأسنان', icon: '✨' },
                { value: 'تزاحم الأسنان', label: 'تزاحم عدم اصطفاف الأسنان', icon: '🦷' },
                { value: 'فراغات بين الأسنان', label: 'وجود فراغات بين الأسنان', icon: '↔️' },
                { value: 'أسنان مكسورة أو متضررة', label: 'أسنان مكسورة أو متضررة', icon: '💎' },
                { value: 'ألم أو حساسية', label: 'ألم أو حساسية مع البارد والساخن', icon: '⚡' },
                { value: 'مظهر الابتسامة', label: 'تحسين مظهر وشكل الابتسامة كلياً', icon: '😁' },
                { value: 'اللثة', label: 'صحة وحجم ونزيف اللثة', icon: '🌿' },
                { value: 'رائحة الفم', label: 'العناية بالنظافة ورائحة الفم', icon: '🧼' },
                { value: 'لا أعرف، أريد معرفة الخيارات المتاحة', label: 'لا أعرف، أريد استكشاف جميع الخيارات', icon: '💬' },
            ],
        },
        {
            key: 'goal',
            title: 'ما النتيجة التي تهمك وتفضلين الوصول إليها أولاً؟',
            subtitle: 'حددي الهدف الرئيسي بالنسبة لك.',
            isMulti: false,
            options: [
                { value: 'ابتسامة أكثر إشراقاً', label: 'ابتسامة ناصعة وأكثر إشراقاً', icon: '✨' },
                { value: 'تحسين مظهر الابتسامة', label: 'تحسين مظهر وشكل الابتسامة', icon: '😁' },
                { value: 'أسنان أكثر انتظاماً', label: 'أسنان أكثر استقامة وانتظاماً', icon: '🦷' },
                { value: 'الاطمئنان على صحة الأسنان', label: 'الاطمئنان والتأكد من صحة الأسنان', icon: '🩺' },
                { value: 'العناية باللثة', label: 'العناية وصحة اللثة', icon: '🌿' },
                { value: 'لا أعرف، أريد استشارة', label: 'لا أعرف، أريد مناقشة الخيارات مع الطبيب', icon: '💬' },
            ],
        },
        {
            key: 'experience',
            title: 'هل سبق أن زرت طبيب الأسنان بخصوص هذا الأمر؟',
            subtitle: 'يساعدنا هذا في تخصيص التوصيات التعليمية لك.',
            isMulti: false,
            options: [
                { value: 'نعم، وأريد متابعة العلاج', label: 'نعم، وأريد متابعة واستكمال العلاج', icon: '✅' },
                { value: 'نعم، لكن ما زلت أبحث عن الحل المناسب', label: 'نعم، لكن ما زلت أبحث عن الحل الأنسب', icon: '🔎' },
                { value: 'لا، هذه أول مرة', label: 'لا، هذه أول مرة أبحث عن استشارة', icon: '🌱' },
                { value: 'لست متأكداً', label: 'لست متأكداً', icon: '❓' },
            ],
        },
        {
            key: 'pain',
            title: 'هل لديك حالياً ألم أو حساسية مفاجئة في الأسنان؟',
            subtitle: 'سؤال مهم للتأكد من سلامتك.',
            isMulti: false,
            options: [
                { value: 'نعم', label: 'نعم، يوجد ألم أو حساسية حالياً', icon: '⚡' },
                { value: 'أحياناً', label: 'أحياناً فقط مع المشروبات الحارة أو الباردة', icon: '🥛' },
                { value: 'لا', label: 'لا، لا يوجد أي ألم حالياً', icon: '🛡️' },
            ],
        },
        {
            key: 'preference',
            title: 'ما النطاق الذي تبحثين عنه حالياً؟',
            subtitle: 'اختر الفئة المفضلة للتركيز عليها.',
            isMulti: false,
            options: [
                { value: 'تجميلي', label: 'تجميلي (تبييض، عدسات، ابتسامة هوليوود)', icon: '💎' },
                { value: 'علاجي', label: 'علاجي (عصب، حشوات، تركيبات، زراعة)', icon: '🩺' },
                { value: 'تقويمي', label: 'تقويمي (تقويم شفاف Invisalign، تعديل الإطباق)', icon: '🦷' },
                { value: 'صحة اللثة والفم', label: 'صحة اللثة وفحص الفم الدوري', icon: '🌿' },
                { value: 'فحص شامل', label: 'فحص شامل وتحديد جميع الخيارات المتاحة', icon: '🔎' },
            ],
        },
    ];

    const currentQuestion = questions[currentQuestionIdx];

    const handleToggleOption = (val) => {
        const qKey = currentQuestion.key;
        if (currentQuestion.isMulti) {
            const currentSelected = answers[qKey] || [];
            const nextSelected = currentSelected.includes(val)
                ? currentSelected.filter((item) => item !== val)
                : [...currentSelected, val];
            setAnswers({ ...answers, [qKey]: nextSelected });
        } else {
            setAnswers({ ...answers, [qKey]: [val] });
        }
    };

    const handleNextQuestion = () => {
        if (currentQuestionIdx < questions.length - 1) {
            setCurrentQuestionIdx(currentQuestionIdx + 1);
        } else {
            // Final Question Answered -> Complete Quiz via Backend API
            setStep('analyzing');
            axios.post('/api/dental-quiz/complete', {
                session_uuid: session.session_uuid,
                answers: answers,
            }).then((res) => {
                if (res.data?.success) {
                    setRecommendations(res.data.recommendations || []);
                    setTimeout(() => setStep('results'), 1000);
                }
            }).catch((err) => {
                console.error("Quiz submit error:", err);
                setStep('results');
            });
        }
    };

    const handleDoctorSelect = (doc) => {
        setSelectedDoctor({ ...doc, clinic });
        setIsDrawerOpen(true);
    };

    return (
        <ClinicLayout clinic={clinic}>
            <Head title={`ما العلاج المناسب لابتسامتك؟ 🦷 - ${clinic.name}`} />

            <div className="min-h-[85vh] py-8 md:py-12 px-4 bg-slate-50/50">
                {/* HERO LANDING STEP */}
                {step === 'hero' && (
                    <div className="w-full max-w-xl mx-auto bg-white rounded-3xl p-6 md:p-10 border border-slate-100 shadow-xl text-center dir-rtl">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-4xl shadow-inner animate-pulse">
                            🦷
                        </div>

                        <span className="inline-block px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-black mb-3 border border-cyan-100">
                            استكشاف خيارات العناية بالأسنان ✨
                        </span>

                        <h1 className="text-2xl md:text-4xl font-black text-slate-900 mb-3 leading-relaxed md:leading-[1.65]">
                            ما العلاج المناسب لابتسامتك؟ 🦷
                        </h1>

                        <p className="text-sm md:text-base text-slate-600 mb-8 leading-relaxed font-medium">
                            أجيبي عن عدة أسئلة سريعة واكتشفي خيارات ومجالات الخدمات السنية التي يمكنك مناقشتها مع طبيب الأسنان في استشارتك القادمة.
                        </p>

                        <button
                            onClick={() => setStep('quiz')}
                            className="w-full py-4 px-6 rounded-2xl text-white font-black text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                            style={{ background: `linear-gradient(135deg, ${primaryColor}, #0e7490)` }}
                        >
                            <span>ابدئي التقييم التفاعلي الان</span>
                            <svg className="w-5 h-5 text-white fill-current transform rotate-180" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>

                        <span className="block mt-4 text-xs font-bold text-slate-400">
                            ⏱️ يستغرق أقل من دقيقة واحدة
                        </span>
                    </div>
                )}

                {/* QUIZ QUESTIONS STEP */}
                {step === 'quiz' && (
                    <div>
                        <QuizProgress
                            currentStep={currentQuestionIdx + 1}
                            totalSteps={questions.length}
                            primaryColor={primaryColor}
                        />

                        <QuizQuestion
                            question={currentQuestion}
                            selectedValues={answers[currentQuestion.key] || []}
                            onToggleOption={handleToggleOption}
                            onNext={handleNextQuestion}
                            onBack={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                            isFirstStep={currentQuestionIdx === 0}
                            primaryColor={primaryColor}
                        />
                    </div>
                )}

                {/* ANALYZING STEP */}
                {step === 'analyzing' && (
                    <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-100 shadow-xl text-center dir-rtl">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-50 border border-cyan-100 flex items-center justify-center text-2xl animate-spin">
                            ⚡
                        </div>
                        <h2 className="text-xl font-black text-slate-900 mb-2">
                            جاري معالجة إجاباتك ومطابقة الخيارات...
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">
                            أنتِ على وشك معرفة الفئات المناسبة للنقاش مع طبيبك.
                        </p>
                    </div>
                )}

                {/* RESULTS STEP */}
                {step === 'results' && (
                    <ResultScreen
                        recommendations={recommendations}
                        answers={answers}
                        doctors={doctors}
                        primaryColor={primaryColor}
                        onOpenReportModal={(svcName = '') => {
                            setPreselectedService(svcName);
                            setShowLeadModal(true);
                        }}
                        onDoctorSelect={handleDoctorSelect}
                    />
                )}
            </div>

            {/* Free Report Lead Modal */}
            {showLeadModal && (
                <ReportLeadModal
                    sessionUuid={session.session_uuid}
                    preselectedService={preselectedService}
                    onClose={() => setShowLeadModal(false)}
                    primaryColor={primaryColor}
                />
            )}

            {/* Doctor AI Chat Drawer */}
            {selectedDoctor && (
                <DoctorAIChatDrawer
                    doctor={selectedDoctor}
                    isOpen={isDrawerOpen}
                    onClose={() => setIsDrawerOpen(false)}
                    onBookingClick={() => {
                        setIsDrawerOpen(false);
                        setShowLeadModal(true);
                    }}
                />
            )}
        </ClinicLayout>
    );
}
