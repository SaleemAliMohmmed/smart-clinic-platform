import React from 'react';

export default function ResultOverview({ score, total = 10, performanceBadge, primaryColor = '#0891b2' }) {
    return (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl relative overflow-hidden text-right dir-rtl">
            <div 
                className="absolute top-0 right-0 left-0 h-2"
                style={{ background: `linear-gradient(90deg, ${primaryColor}, #0284c7)` }}
            />

            <div className="text-center mb-6">
                <span className="inline-block px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-black mb-3 border border-cyan-100">
                    نتيجة اختبار معرفة صحة الأسنان 🧪
                </span>

                {/* Score Number Display */}
                <div className="w-32 h-32 mx-auto rounded-3xl bg-slate-900 text-white flex flex-col items-center justify-center shadow-xl border-4 border-white ring-4 ring-cyan-100 my-2">
                    <span className="text-4xl font-black text-cyan-400 dir-ltr">{score} / {total}</span>
                    <span className="text-[10px] font-bold text-slate-300 mt-1">درجة المعرفة العامة</span>
                </div>

                {/* Performance Badge */}
                <div className="mt-4">
                    <span className={`inline-block text-base font-black px-4 py-1.5 rounded-full border shadow-sm mb-2 ${performanceBadge.color}`}>
                        {performanceBadge.badge}
                    </span>
                    <p className="text-xs md:text-sm text-slate-600 font-medium max-w-md mx-auto leading-relaxed">
                        {performanceBadge.description}
                    </p>
                </div>
            </div>

            {/* Educational Knowledge Disclaimer Alert */}
            <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 leading-relaxed flex items-start gap-2.5">
                <span className="text-base text-cyan-600 shrink-0">ℹ️</span>
                <span>
                    <strong>ملاحظـة توعوية:</strong> هذه النتيجة تقيس مدى استيعابك ومعرفتك العامة بأساسيات العناية اليومية بالأسنان واللثة، وتعتبر أداة تثقيفية واستكشافية ولا تشخص حالتك الصحية أو تقيم سلامة أسنانك سريرياً.
                </span>
            </div>
        </div>
    );
}
