import React from 'react';
import ScoreCircle from './ScoreCircle';
import HealthDimensions from './HealthDimensions';

export default function ResultScreen({ 
    score, 
    levelBadge, 
    description, 
    color, 
    dimensionScores, 
    positivePoints, 
    focusPoints, 
    onGetGuide, 
    primaryColor, 
    secondaryColor 
}) {
    return (
        <div className="bg-white rounded-3xl shadow-2xl border border-rose-100 p-6 md:p-10 max-w-3xl mx-auto space-y-8 dir-rtl text-right animate-in fade-in duration-500">
            
            {/* Header & Score Gauge */}
            <div className="text-center space-y-4">
                <span className="inline-block text-xs font-black px-4 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                    نتيجة التقييم التوعوي
                </span>
                
                <h2 className="text-xl md:text-2xl font-black text-slate-900">
                    🌸 مؤشر الوعي والعناية بصحة المرأة
                </h2>

                <div className="flex justify-center py-2">
                    <ScoreCircle score={score} primaryColor={primaryColor} />
                </div>

                <div className="space-y-2">
                    <span className={`inline-block text-xs md:text-sm font-black px-5 py-2 rounded-full border shadow-sm ${color || 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                        {levelBadge || '🌸 مستوى وعي جيد'}
                    </span>
                    <p className="text-slate-600 text-xs md:text-sm font-medium max-w-lg mx-auto leading-relaxed">
                        {description}
                    </p>
                </div>

                <p className="text-[11px] text-slate-400 font-bold max-w-md mx-auto">
                    هذه النتيجة تعكس إجاباتكِ حول بعض العادات والممارسات الصحية، ولا تمثل تقييمًا طبيًا لصحتكِ.
                </p>
            </div>

            {/* Positive Points & Focus Points */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Positive Points */}
                <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-5 space-y-3">
                    <h4 className="font-black text-xs md:text-sm text-emerald-800 flex items-center gap-2">
                        <span>✨ نقاط إيجابية في نمط حياتكِ:</span>
                    </h4>
                    <ul className="space-y-2 text-xs text-emerald-900 font-semibold">
                        {(positivePoints || []).map((pt, i) => (
                            <li key={i} className="flex items-start gap-2">
                                <span className="text-emerald-600 shrink-0">✓</span>
                                <span>{pt}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Focus Points */}
                <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-5 space-y-3">
                    <h4 className="font-black text-xs md:text-sm text-amber-800 flex items-center gap-2">
                        <span>🌱 جوانب يمكنكِ الاهتمام بها:</span>
                    </h4>
                    <ul className="space-y-2 text-xs text-amber-900 font-semibold">
                        {(focusPoints || []).map((pt, i) => (
                            <li key={i} className="flex items-start gap-2">
                                <span className="text-amber-600 shrink-0">•</span>
                                <span>{pt}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Health Dimensions Visual Progress Bars */}
            <HealthDimensions dimensions={dimensionScores} primaryColor={primaryColor} />

            {/* Lead Magnet Banner & CTA */}
            <div className="bg-gradient-to-r from-rose-900 via-pink-900 to-purple-950 rounded-3xl p-6 md:p-8 text-white space-y-4 text-center shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-rose-500/10 blur-2xl pointer-events-none" />
                
                <span className="text-xs font-black px-3.5 py-1 rounded-full bg-white/10 border border-white/10 inline-block text-rose-200">
                    🌸 نتيجتكِ جاهزة
                </span>
                
                <h3 className="text-lg md:text-2xl font-black text-white">
                    احصلي على دليل العناية بصحة المرأة مجاناً
                </h3>

                <p className="text-white/80 text-xs md:text-sm max-w-lg mx-auto font-medium leading-relaxed">
                    احفظي نتيجتكِ واحصلي على دليل توعوي شامل يساعدكِ على مراجعة بعض أساسيات العناية بصحة المرأة والتحضير لمناقشة طبيبتكِ.
                </p>

                <button
                    onClick={onGetGuide}
                    className="px-8 py-4 rounded-2xl text-slate-900 font-black text-sm hover:scale-105 transition-all shadow-xl bg-white hover:bg-slate-50"
                >
                    احصلي على دليلكِ مجاناً ←
                </button>
            </div>

        </div>
    );
}
