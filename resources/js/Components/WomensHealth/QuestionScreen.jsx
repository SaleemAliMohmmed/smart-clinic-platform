import React from 'react';
import ProgressBar from './ProgressBar';
import AnswerOption from './AnswerOption';

export default function QuestionScreen({ 
    question, 
    currentIndex, 
    totalQuestions, 
    selectedAnswer, 
    onSelectAnswer, 
    onNext, 
    onPrev, 
    primaryColor 
}) {
    if (!question) return null;

    const options = ['دائمًا', 'غالبًا', 'أحيانًا', 'نادرًا'];

    return (
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 p-6 md:p-10 max-w-3xl mx-auto space-y-6 dir-rtl text-right animate-in fade-in duration-300">
            
            {/* Top Progress Bar */}
            <ProgressBar 
                currentStep={currentIndex + 1} 
                totalSteps={totalQuestions} 
                primaryColor={primaryColor} 
            />

            {/* Question Header & Category */}
            <div className="space-y-3 pt-2">
                <span className="inline-block text-[11px] font-black px-3.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                    {question.category || 'صحة المرأة'} 🌸
                </span>
                <h3 className="text-lg md:text-2xl font-black text-slate-900 leading-snug">
                    {question.question}
                </h3>
            </div>

            {/* Answer Options List */}
            <div className="space-y-3 pt-2">
                {options.map((opt) => (
                    <AnswerOption
                        key={opt}
                        label={opt}
                        isSelected={selectedAnswer === opt}
                        onClick={() => {
                            onSelectAnswer(opt);
                        }}
                        primaryColor={primaryColor}
                    />
                ))}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 gap-4">
                <button
                    type="button"
                    onClick={onPrev}
                    disabled={currentIndex === 0}
                    className={`px-5 py-2.5 rounded-xl font-black text-xs md:text-sm transition-all flex items-center gap-1 ${
                        currentIndex === 0
                            ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                >
                    <span>→</span>
                    <span>السابق</span>
                </button>

                <button
                    type="button"
                    onClick={onNext}
                    disabled={!selectedAnswer}
                    className={`px-7 py-3 rounded-xl font-black text-xs md:text-sm text-white transition-all shadow-md flex items-center gap-1.5 ${
                        !selectedAnswer
                            ? 'opacity-50 cursor-not-allowed bg-slate-400'
                            : 'hover:scale-105 shadow-lg'
                    }`}
                    style={{
                        backgroundColor: selectedAnswer ? (primaryColor || '#be185d') : undefined
                    }}
                >
                    <span>{currentIndex === totalQuestions - 1 ? 'عرض النتيجة' : 'التالي'}</span>
                    <span>←</span>
                </button>
            </div>

        </div>
    );
}
