import React from 'react';

export default function QuizProgressBar({ currentStep, totalSteps = 10, primaryColor = '#0891b2' }) {
    const percentage = Math.round((currentStep / totalSteps) * 100);

    return (
        <div className="w-full max-w-xl mx-auto mb-6 dir-rtl">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span className="text-slate-900 font-black">السؤال {currentStep} من {totalSteps}</span>
                <span className="text-cyan-700 dir-ltr font-mono font-bold">{percentage}%</span>
            </div>

            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
                <div 
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{ 
                        width: `${percentage}%`,
                        background: `linear-gradient(90deg, ${primaryColor}, #0284c7)` 
                    }}
                />
            </div>
        </div>
    );
}
