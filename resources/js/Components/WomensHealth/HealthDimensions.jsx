import React from 'react';

export default function HealthDimensions({ dimensions, primaryColor }) {
    if (!dimensions || Object.keys(dimensions).length === 0) return null;

    const icons = {
        'المتابعة الصحية': '🏥',
        'الدورة الشهرية': '🌸',
        'النشاط البدني': '🏃‍♀️',
        'النوم والراحة': '🌙',
        'التغذية الصحية': '🥗',
        'الفحوصات الدورية': '🩺',
        'الوعي بالأعراض': '💡',
        'العناية بالذات': '✨',
    };

    return (
        <div className="space-y-3.5 text-right dir-rtl">
            <h4 className="font-black text-sm text-slate-800 flex items-center gap-2">
                <span>📊 الأبعاد البصرية لمستوى الوعي:</span>
            </h4>
            
            <div className="space-y-3 bg-slate-50 p-4 md:p-6 rounded-2xl border border-slate-200/80">
                {Object.entries(dimensions).map(([cat, pct]) => (
                    <div key={cat} className="space-y-1">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                            <span className="flex items-center gap-1.5">
                                <span>{icons[cat] || '📍'}</span>
                                <span>{cat}</span>
                            </span>
                            <span className="font-black text-rose-700">{pct}%</span>
                        </div>
                        <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                            <div 
                                className="h-full rounded-full transition-all duration-700 ease-out"
                                style={{ 
                                    width: `${pct}%`,
                                    backgroundColor: primaryColor || '#be185d'
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
