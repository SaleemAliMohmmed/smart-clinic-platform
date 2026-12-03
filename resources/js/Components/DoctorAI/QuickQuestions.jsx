import React from 'react';

export default function QuickQuestions({ questions, onSelectQuestion, disabled }) {
    if (!questions || questions.length === 0) return null;

    return (
        <div className="py-2 px-1">
            <p className="text-[11px] font-bold text-slate-400 mb-2 text-right">أسئلة مقترحة سريعة:</p>
            <div className="flex flex-wrap gap-2 justify-start dir-rtl">
                {questions.map((q) => (
                    <button
                        key={q.id}
                        onClick={() => onSelectQuestion(q.text)}
                        disabled={disabled}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-900 hover:text-white hover:border-slate-900 shadow-sm transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-right"
                    >
                        {q.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
