import React from 'react';

export default function AnswerOption({ label, isSelected, onClick, primaryColor }) {
    const icons = {
        'دائمًا': '🟢',
        'غالبًا': '🔵',
        'أحيانًا': '🟡',
        'نادرًا': '⚪',
    };

    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full p-4 md:p-5 rounded-2xl border text-right font-black text-sm md:text-base transition-all duration-200 flex items-center justify-between shadow-sm hover:shadow-md ${
                isSelected 
                    ? 'border-2 bg-rose-50/80 shadow-md scale-[1.01]' 
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
            }`}
            style={{
                borderColor: isSelected ? (primaryColor || '#be185d') : undefined,
                color: isSelected ? (primaryColor || '#be185d') : undefined
            }}
        >
            <span className="flex items-center gap-3">
                <span className="text-lg">{icons[label] || '🌸'}</span>
                <span>{label}</span>
            </span>

            <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs transition-colors ${
                isSelected 
                    ? 'bg-rose-600 text-white border-rose-600' 
                    : 'border-slate-300 bg-white text-transparent'
            }`}>
                ✓
            </span>
        </button>
    );
}
