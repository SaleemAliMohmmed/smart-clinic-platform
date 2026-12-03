import React from 'react';

export default function ProgressBar({ currentStep, totalSteps, primaryColor }) {
    const percentage = Math.round((currentStep / totalSteps) * 100);

    return (
        <div className="w-full space-y-2 dir-rtl text-right">
            <div className="flex justify-between items-center text-xs font-black text-slate-600">
                <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span>السؤال {currentStep} من {totalSteps}</span>
                </span>
                <span className="text-slate-400 dir-ltr">{percentage}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
                <div 
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{ 
                        width: `${percentage}%`,
                        backgroundColor: primaryColor || '#be185d'
                    }}
                />
            </div>
        </div>
    );
}
