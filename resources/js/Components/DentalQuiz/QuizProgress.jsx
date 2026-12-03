import React from 'react';

export default function QuizProgress({ currentStep, totalSteps = 5, primaryColor = '#0891b2' }) {
    const percentage = Math.round((currentStep / totalSteps) * 100);

    const stepTitles = [
        '01 الاحتياج',
        '02 الهدف',
        '03 التجربة',
        '04 الأولوية',
        '05 النتيجة',
    ];

    return (
        <div className="w-full max-w-xl mx-auto mb-6 dir-rtl">
            {/* Header info */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span className="text-slate-900 font-black">السؤال {currentStep} من {totalSteps}</span>
                <span className="text-cyan-700 dir-ltr">{percentage}%</span>
            </div>

            {/* Progress Bar Container */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
                <div 
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{ 
                        width: `${percentage}%`,
                        background: `linear-gradient(90deg, ${primaryColor}, #0284c7)` 
                    }}
                />
            </div>

            {/* Desktop Step Titles Indicator */}
            <div className="hidden sm:flex justify-between items-center mt-3 text-[11px] font-bold text-slate-400">
                {stepTitles.map((title, idx) => {
                    const stepNum = idx + 1;
                    const isActive = currentStep === stepNum;
                    const isPassed = currentStep > stepNum;

                    return (
                        <span 
                            key={stepNum} 
                            className={`transition-colors ${
                                isActive 
                                    ? 'text-cyan-700 font-black' 
                                    : isPassed 
                                        ? 'text-slate-700' 
                                        : 'text-slate-300'
                            }`}
                        >
                            {title}
                        </span>
                    );
                })}
            </div>
        </div>
    );
}
