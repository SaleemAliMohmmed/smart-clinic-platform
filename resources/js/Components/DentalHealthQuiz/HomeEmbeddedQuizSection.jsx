import React, { useState } from 'react';
import axios from 'axios';
import QuizHero from './QuizHero';
import QuizProgressBar from './QuizProgressBar';
import QuestionCard from './QuestionCard';
import ResultOverview from './ResultOverview';
import AnswerReviewSection from './AnswerReviewSection';
import PdfLeadMagnet from './PdfLeadMagnet';
import DoctorCTASection from './DoctorCTASection';

export default function HomeEmbeddedQuizSection({ 
    clinic, 
    quiz, 
    session, 
    questions = [], 
    doctors = [], 
    onDoctorSelect 
}) {
    if (!quiz || !session || !questions || questions.length === 0) return null;

    const [step, setStep] = useState('hero'); // 'hero' | 'quiz' | 'analyzing' | 'results'
    const [currentIdx, setCurrentIdx] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    
    // Result State
    const [score, setScore] = useState(0);
    const [total, setTotal] = useState(10);
    const [performanceBadge, setPerformanceBadge] = useState({ badge: '', description: '', color: '' });
    const [incorrectTopics, setIncorrectTopics] = useState([]);

    const primaryColor = clinic.primary_color || '#0891b2';
    const currentQuestion = questions[currentIdx] || null;

    const handleSelectOption = (opt) => {
        if (!currentQuestion) return;

        const updatedAnswers = { ...userAnswers, [currentQuestion.id]: opt };
        setUserAnswers(updatedAnswers);

        setTimeout(() => {
            if (currentIdx < questions.length - 1) {
                setCurrentIdx(currentIdx + 1);
            } else {
                setStep('analyzing');
                axios.post('/api/dental-health-quiz/complete', {
                    session_uuid: session.session_uuid,
                    answers: updatedAnswers,
                }).then(res => {
                    if (res.data?.success) {
                        setScore(res.data.score || 0);
                        setTotal(res.data.total || 10);
                        setPerformanceBadge(res.data.performance_badge || {});
                        setIncorrectTopics(res.data.incorrect_topics || []);
                        setTimeout(() => setStep('results'), 1000);
                    }
                }).catch(err => {
                    console.error("Health quiz complete error:", err);
                    setStep('results');
                });
            }
        }, 280);
    };

    return (
        <section className="py-12 md:py-16 bg-gradient-to-b from-slate-50 via-cyan-50/30 to-slate-50 border-y border-slate-200/60 relative overflow-hidden dir-rtl">
            {/* Background Decorative Accent Elements */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-5xl mx-auto px-4 relative z-10">
                {/* Section Title */}
                <div className="text-center mb-8">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-cyan-100/80 text-cyan-800 text-xs font-black mb-2 border border-cyan-200">
                        اختبار تفاعلي توعوي 🧪
                    </span>
                    <h2 className="text-2xl md:text-4xl font-black text-slate-900">
                        اختبر معلوماتك عن صحة أسنانك 🦷
                    </h2>
                    <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
                        تعرّفي على مدى معرفتك بأساسيات العناية اليومية بالأسنان واحصلي على الدليل التوعوي المجاني.
                    </p>
                </div>

                {/* Embedded Step 1: Hero Landing */}
                {step === 'hero' && (
                    <QuizHero
                        quiz={quiz}
                        onStart={() => setStep('quiz')}
                        primaryColor={primaryColor}
                    />
                )}

                {/* Embedded Step 2: 10 Questions Engine */}
                {step === 'quiz' && currentQuestion && (
                    <div>
                        <QuizProgressBar
                            currentStep={currentIdx + 1}
                            totalSteps={questions.length || 10}
                            primaryColor={primaryColor}
                        />

                        <QuestionCard
                            question={currentQuestion}
                            selectedAnswer={userAnswers[currentQuestion.id]}
                            onSelectOption={handleSelectOption}
                            primaryColor={primaryColor}
                        />
                    </div>
                )}

                {/* Embedded Step 3: Analyzing State */}
                {step === 'analyzing' && (
                    <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-100 shadow-xl text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-50 border border-cyan-100 flex items-center justify-center text-2xl animate-spin">
                            ⚡
                        </div>
                        <h3 className="text-xl font-black text-slate-900 mb-2">
                            جاري حساب نتيجتك وتجهيز التقرير...
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                            لحظات بسيطة لمعرفة نتيجتك التوعوية.
                        </p>
                    </div>
                )}

                {/* Embedded Step 4: Results Display & Value Lead Magnet */}
                {step === 'results' && (
                    <div className="w-full max-w-2xl mx-auto space-y-6">
                        <ResultOverview
                            score={score}
                            total={total}
                            performanceBadge={performanceBadge}
                            primaryColor={primaryColor}
                        />

                        <AnswerReviewSection
                            incorrectTopics={incorrectTopics}
                        />

                        <PdfLeadMagnet
                            sessionUuid={session.session_uuid}
                            clinic={clinic}
                            primaryColor={primaryColor}
                        />

                        <DoctorCTASection
                            doctors={doctors}
                            onSelectDoctor={onDoctorSelect}
                        />
                    </div>
                )}
            </div>
        </section>
    );
}
