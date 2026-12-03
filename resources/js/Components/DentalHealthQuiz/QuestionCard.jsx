import React from 'react';

export default function QuestionCard({ 
    question, 
    selectedAnswer, 
    onSelectOption, 
    primaryColor = '#0891b2' 
}) {
    const options = question.options || [];

    return (
        <div className="w-full max-w-xl mx-auto bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl dir-rtl animate-fadeIn">
            {/* Category Tag */}
            <div className="mb-4 text-right">
                <span className="text-[11px] font-black text-cyan-700 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-100">
                    أساسيات العناية اليومية 🪥
                </span>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 mt-3 leading-snug">
                    {question.question}
                </h2>
            </div>

            {/* 4 Answer Option Cards */}
            <div className="space-y-3 mb-6">
                {options.map((opt, idx) => {
                    const isSelected = selectedAnswer === opt;
                    const letter = String.fromCharCode(65 + idx); // A, B, C, D

                    return (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => onSelectOption(opt)}
                            className={`w-full text-right p-4 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between gap-3 group ${
                                isSelected 
                                    ? 'bg-cyan-50/80 border-cyan-600 shadow-md scale-[1.01]' 
                                    : 'bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50/60 shadow-sm'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs transition-colors shrink-0 ${
                                    isSelected ? 'bg-cyan-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                                }`}>
                                    {letter}
                                </span>
                                <span className={`text-sm md:text-base font-bold ${isSelected ? 'text-slate-900 font-black' : 'text-slate-700'}`}>
                                    {opt}
                                </span>
                            </div>

                            <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all shrink-0 ${
                                isSelected 
                                    ? 'bg-cyan-600 border-cyan-600 text-white' 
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
                })}
            </div>
        </div>
    );
}
