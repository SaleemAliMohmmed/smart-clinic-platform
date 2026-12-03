import React from 'react';
import AnswerCard from './AnswerCard';

export default function QuizQuestion({ 
    question, 
    selectedValues = [], 
    onToggleOption, 
    onNext, 
    onBack, 
    isFirstStep, 
    primaryColor = '#0891b2' 
}) {
    const selectedCount = selectedValues.length;

    return (
        <div className="w-full max-w-xl mx-auto bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl dir-rtl animate-fadeIn">
            {/* Question Title & Subtitle */}
            <div className="mb-6 text-right">
                <span className="text-xs font-black text-cyan-700 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-100">
                    {question.isMulti ? 'يمكنك اختيار أكثر من إجابة' : 'اختاري الإجابة الأقرب بحسب حالتك'}
                </span>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 mt-3 leading-snug">
                    {question.title}
                </h2>
                {question.subtitle && (
                    <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
                        {question.subtitle}
                    </p>
                )}
            </div>

            {/* Answer Options Grid */}
            <div className="space-y-3 mb-6">
                {question.options.map((opt) => {
                    const isSelected = selectedValues.includes(opt.value);
                    return (
                        <AnswerCard
                            key={opt.value}
                            option={opt}
                            isSelected={isSelected}
                            isMulti={question.isMulti}
                            onClick={() => onToggleOption(opt.value)}
                            primaryColor={primaryColor}
                        />
                    );
                })}
            </div>

            {/* Pain / Urgent Symptoms Safety Banner if user selected pain */}
            {question.key === 'pain' && selectedValues.includes('نعم') && (
                <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-right text-xs md:text-sm text-amber-800 leading-relaxed space-y-2">
                    <div className="font-black flex items-center gap-1.5 text-amber-900">
                        <span>⚠️ تنبيه طبي هـام:</span>
                    </div>
                    <p>
                        إذا كان الألم شديداً أو مفاجئاً، فمن الأفضل التواصل مع طبيب الأسنان مباشرة للحصول على تقييم مناسب بدون تأخير.
                    </p>
                </div>
            )}

            {/* Counter & Action Navigation Buttons */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                {!isFirstStep ? (
                    <button
                        type="button"
                        onClick={onBack}
                        className="py-3.5 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs md:text-sm transition-colors"
                    >
                        السابق
                    </button>
                ) : (
                    <div />
                )}

                <div className="flex items-center gap-3">
                    {question.isMulti && (
                        <span className="text-xs font-bold text-slate-400">
                            تم اختيار {selectedCount}
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={onNext}
                        disabled={selectedCount === 0}
                        className="py-3.5 px-7 rounded-xl text-white font-black text-sm shadow-md transition-all active:scale-95 disabled:opacity-40 flex items-center gap-2"
                        style={{ background: primaryColor }}
                    >
                        <span>التالي</span>
                        <svg className="w-4 h-4 fill-current transform rotate-180" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
