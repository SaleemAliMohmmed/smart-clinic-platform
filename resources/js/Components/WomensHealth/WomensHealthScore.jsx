import React, { useState, useEffect } from 'react';
import axios from 'axios';
import IntroScreen from './IntroScreen';
import QuestionScreen from './QuestionScreen';
import ResultScreen from './ResultScreen';
import LeadForm from './LeadForm';
import SuccessScreen from './SuccessScreen';

export default function WomensHealthScore({ clinic, initialQuestions, initialAssessment }) {
    const primaryColor = clinic?.primary_color || '#be185d';
    const secondaryColor = clinic?.secondary_color || '#d97706';

    const [step, setStep] = useState('intro'); // intro, question, result, lead, success
    const [questions, setQuestions] = useState(initialQuestions || []);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    const [assessmentUuid, setAssessmentUuid] = useState(initialAssessment?.session_uuid || null);
    
    const [starting, setStarting] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [leadLoading, setLeadLoading] = useState(false);
    
    // Result State
    const [resultData, setResultData] = useState(null);
    const [leadResult, setLeadResult] = useState(null);

    // Automatically load questions if not passed initially
    useEffect(() => {
        if ((!questions || questions.length === 0) && clinic?.slug) {
            axios.post(`/api/women-health-score/start/${clinic.slug}`)
                .then(res => {
                    if (res.data.success) {
                        if (res.data.questions) setQuestions(res.data.questions);
                        if (res.data.assessment) setAssessmentUuid(res.data.assessment.session_uuid);
                    }
                })
                .catch(err => console.error("Load questions error:", err));
        }
    }, [clinic?.slug]);

    // Start Assessment
    const handleStart = () => {
        if (!assessmentUuid || !questions || questions.length === 0) {
            setStarting(true);
            axios.post(`/api/women-health-score/start/${clinic.slug}`)
                .then(res => {
                    setStarting(false);
                    if (res.data.success) {
                        if (res.data.questions) setQuestions(res.data.questions);
                        if (res.data.assessment) setAssessmentUuid(res.data.assessment.session_uuid);
                        setStep('question');
                    }
                })
                .catch(err => {
                    setStarting(false);
                    console.error("Start assessment error:", err);
                    setStep('question');
                });
        } else {
            setStep('question');
        }
    };

    // Select Answer Option
    const handleSelectOption = (optionLabel) => {
        const q = questions[currentQuestionIndex];
        if (!q) return;

        setUserAnswers(prev => ({
            ...prev,
            [q.id]: optionLabel
        }));
    };

    // Next Question or Calculate Score
    const handleNextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            // Submit all answers to Laravel server for server-side score calculation
            handleSubmitAnswers();
        }
    };

    // Previous Question
    const handlePrevQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    // Submit Answers to Backend
    const handleSubmitAnswers = () => {
        setSubmitting(true);
        axios.post('/api/women-health-score/submit', {
            session_uuid: assessmentUuid,
            answers: userAnswers,
        })
        .then(res => {
            setSubmitting(false);
            if (res.data.success) {
                setResultData(res.data);
                setStep('result');
            }
        })
        .catch(err => {
            setSubmitting(false);
            console.error("Score calculation error:", err);
            alert("حدث خطأ أثناء حساب النتيجة، يرجى إعادة التأكد والمحاولة.");
        });
    };

    // Lead Form Submission
    const handleLeadSubmit = (formData) => {
        setLeadLoading(true);
        axios.post('/api/women-health-score/lead', {
            session_uuid: assessmentUuid,
            name: formData.name,
            phone: formData.phone,
            email: formData.email,
        })
        .then(res => {
            setLeadLoading(false);
            if (res.data.success) {
                setLeadResult(res.data);
                setStep('success');
            }
        })
        .catch(err => {
            setLeadLoading(false);
            console.error("Lead submission error:", err);
            alert("حدث خطأ أثناء إرسال البيانات، يرجى إعادة المحاولة.");
        });
    };

    // Reset Flow
    const handleReset = () => {
        setStep('intro');
        setCurrentQuestionIndex(0);
        setUserAnswers({});
        setResultData(null);
        setLeadResult(null);
    };

    const currentQuestion = questions[currentQuestionIndex];
    const currentSelectedOption = currentQuestion ? userAnswers[currentQuestion.id] : null;

    return (
        <div className="w-full">
            {step === 'intro' && (
                <IntroScreen
                    onStart={handleStart}
                    starting={starting}
                    primaryColor={primaryColor}
                    secondaryColor={secondaryColor}
                />
            )}

            {step === 'question' && (
                <QuestionScreen
                    question={currentQuestion}
                    currentIndex={currentQuestionIndex}
                    totalQuestions={questions.length}
                    selectedAnswer={currentSelectedOption}
                    onSelectAnswer={handleSelectOption}
                    onNext={handleNextQuestion}
                    onPrev={handlePrevQuestion}
                    primaryColor={primaryColor}
                />
            )}

            {step === 'result' && resultData && (
                <ResultScreen
                    score={resultData.score}
                    levelBadge={resultData.level_badge}
                    description={resultData.description}
                    color={resultData.color}
                    dimensionScores={resultData.dimension_scores}
                    positivePoints={resultData.positive_points}
                    focusPoints={resultData.focus_points}
                    onGetGuide={() => setStep('lead')}
                    primaryColor={primaryColor}
                    secondaryColor={secondaryColor}
                />
            )}

            {step === 'lead' && (
                <LeadForm
                    onSubmit={handleLeadSubmit}
                    loading={leadLoading}
                    primaryColor={primaryColor}
                    secondaryColor={secondaryColor}
                />
            )}

            {step === 'success' && leadResult && (
                <SuccessScreen
                    pdfUrl={leadResult.pdf_url}
                    whatsappUrl={leadResult.whatsapp_url}
                    clinicSlug={clinic.slug}
                    onReset={handleReset}
                    primaryColor={primaryColor}
                />
            )}
        </div>
    );
}
