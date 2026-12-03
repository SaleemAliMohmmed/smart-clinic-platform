import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import ClinicLayout from '@/Layouts/ClinicLayout';
import QuizHero from '@/Components/DentalHealthQuiz/QuizHero';
import QuizProgressBar from '@/Components/DentalHealthQuiz/QuizProgressBar';
import QuestionCard from '@/Components/DentalHealthQuiz/QuestionCard';
import ResultOverview from '@/Components/DentalHealthQuiz/ResultOverview';
import AnswerReviewSection from '@/Components/DentalHealthQuiz/AnswerReviewSection';
import PdfLeadMagnet from '@/Components/DentalHealthQuiz/PdfLeadMagnet';
import DoctorCTASection from '@/Components/DentalHealthQuiz/DoctorCTASection';
import DoctorAIChatDrawer from '@/Components/DoctorAI/DoctorAIChatDrawer';

export default function DentalHealthQuizPage({ clinic, quiz, session, questions = [], doctors = [] }) {
    const [step, setStep] = useState('hero'); // 'hero' | 'quiz' | 'analyzing' | 'results'
    const [currentIdx, setCurrentIdx] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    
    // Result State
    const [score, setScore] = useState(0);
    const [total, setTotal] = useState(10);
    const [performanceBadge, setPerformanceBadge] = useState({ badge: '', description: '', color: '' });
    const [incorrectTopics, setIncorrectTopics] = useState([]);

    // Doctor AI Drawer state
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const primaryColor = clinic.primary_color || '#0891b2';
    const currentQuestion = questions[currentIdx] || null;

    const handleSelectOption = (opt) => {
        if (!currentQuestion) return;

        const updatedAnswers = { ...userAnswers, [currentQuestion.id]: opt };
        setUserAnswers(updatedAnswers);

        // Auto-advance after brief smooth transition
        setTimeout(() => {
            if (currentIdx < questions.length - 1) {
                setCurrentIdx(currentIdx + 1);
            } else {
                // All 10 questions answered -> Complete Quiz API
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

    const handleDoctorSelect = (doc) => {
        setSelectedDoctor({ ...doc, clinic });
        setIsDrawerOpen(true);
    };

    return (
        <ClinicLayout clinic={clinic}>
            <Head title={`اختبر معلوماتك عن صحة أسنانك 🧪 - ${clinic.name}`} />

            <div className="min-h-[85vh] py-8 md:py-12 px-4 bg-slate-50/50">
                {/* Step 1: Hero Landing */}
                {step === 'hero' && (
                    <QuizHero
                        quiz={quiz}
                        onStart={() => setStep('quiz')}
                        primaryColor={primaryColor}
                    />
                )}

                {/* Step 2: 10 Questions Engine */}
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

                {/* Step 3: Analyzing State */}
                {step === 'analyzing' && (
                    <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-100 shadow-xl text-center dir-rtl">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-50 border border-cyan-100 flex items-center justify-center text-2xl animate-spin">
                            ⚡
                        </div>
                        <h2 className="text-xl font-black text-slate-900 mb-2">
                            جاري حساب نتيجتك وتجهيز التقرير...
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">
                            أنتِ على وشك معرفة مدى استيعابك بأساسيات العناية بالأسنان.
                        </p>
                    </div>
                )}

                {/* Step 4: Results Display & Value Lead Magnet */}
                {step === 'results' && (
                    <div className="w-full max-w-2xl mx-auto space-y-6 dir-rtl">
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
                            onSelectDoctor={handleDoctorSelect}
                        />
                    </div>
                )}
            </div>

            {/* Doctor AI Chat Drawer */}
            {selectedDoctor && (
                <DoctorAIChatDrawer
                    doctor={selectedDoctor}
                    isOpen={isDrawerOpen}
                    onClose={() => setIsDrawerOpen(false)}
                />
            )}
        </ClinicLayout>
    );
}
