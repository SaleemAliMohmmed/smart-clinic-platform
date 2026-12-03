import React from 'react';

export default function SmileMetric({ title, subtitle, score, badge, barColor }) {
    return (
        <div className="space-y-2 text-right">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">{title}</h3>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${badge.color}`}>
                        {badge.text}
                    </span>
                </div>
                <span className="text-sm font-black text-slate-700 dir-ltr">{score}%</span>
            </div>

            <p className="text-xs text-slate-500 font-medium">{subtitle}</p>

            {/* Custom Progress Bar */}
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
                <div 
                    className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-1000 ease-out`}
                    style={{ width: `${score}%` }}
                />
            </div>
        </div>
    );
}
