import React from 'react';

export default function AnswerCard({ option, isSelected, onClick, isMulti = false, primaryColor = '#0891b2' }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full text-right p-4 md:p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between gap-3 group ${
                isSelected 
                    ? 'bg-cyan-50/70 border-cyan-500 shadow-md scale-[1.01]' 
                    : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 shadow-sm'
            }`}
        >
            <div className="flex items-center gap-3">
                <span className="text-xl shrink-0 group-hover:scale-110 transition-transform">
                    {option.icon || '🦷'}
                </span>
                <span className={`text-sm md:text-base font-bold ${isSelected ? 'text-slate-900 font-black' : 'text-slate-700'}`}>
                    {option.label}
                </span>
            </div>

            {/* Checkbox / Selection Indicator */}
            <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all shrink-0 ${
                isSelected 
                    ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm' 
                    : 'border-slate-300 bg-white group-hover:border-slate-400'
            }`}>
                {isSelected && (
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                )}
            </div>
        </button>
    );
}
