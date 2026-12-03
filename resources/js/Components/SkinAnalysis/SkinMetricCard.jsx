import React from 'react';

export default function SkinMetricCard({ title, subtitle, score = 70, level = 'good', icon = '💧' }) {
    const getBadgeStyle = (scoreVal) => {
        if (scoreVal >= 75) return { label: 'ممتاز بصرياً ✨', text: 'text-emerald-700 bg-emerald-50 border-emerald-200', bar: 'bg-emerald-500' };
        if (scoreVal >= 60) return { label: 'متوسط 👍', text: 'text-cyan-700 bg-cyan-50 border-cyan-200', bar: 'bg-cyan-500' };
        return { label: 'يحتاج عناية 💧', text: 'text-amber-700 bg-amber-50 border-amber-200', bar: 'bg-amber-500' };
    };

    const badge = getBadgeStyle(score);

    return (
        <div className="bg-slate-50/80 rounded-2xl p-4 md:p-5 border border-slate-200/80 text-right space-y-3 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xl">{icon}</span>
                    <h4 className="text-sm md:text-base font-black text-slate-900">{title}</h4>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-black border ${badge.text}`}>
                    {badge.label}
                </span>
            </div>

            {subtitle && (
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {subtitle}
                </p>
            )}

            {/* Progress Bar Container */}
            <div className="space-y-1 pt-1">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                    <span>نسبة المؤشر البصري</span>
                    <span>{score}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-700 ${badge.bar}`}
                        style={{ width: `${Math.min(100, Math.max(5, score))}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
