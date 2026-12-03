import React from 'react';

export default function AnalysisIntro({ onSelectUpload, onSelectCamera, primaryColor = '#d946ef' }) {
    return (
        <div className="space-y-6 text-center dir-rtl">
            {/* Header Badge */}
            <div className="w-16 h-16 mx-auto rounded-3xl bg-pink-50 border border-pink-100 flex items-center justify-center text-3xl shadow-inner">
                🧴
            </div>

            <div className="space-y-2">
                <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                    لنبدأ بتحليل بشرتك ✨
                </h2>
                <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed max-w-md mx-auto">
                    ارفعي صورة واضحة لوجهك حتى نتمكن من تحليل المؤشرات البصرية الظاهرة لمنحك قراءة أولية وتوصيات عناية تجميلية مخصصة.
                </p>
            </div>

            {/* Selection Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto pt-2">
                <button
                    onClick={onSelectCamera}
                    className="p-5 rounded-2xl border-2 border-slate-200 hover:border-pink-500 bg-slate-50/50 hover:bg-pink-50/30 transition-all duration-300 flex flex-col items-center justify-center gap-3 text-slate-800 hover:text-pink-600 group"
                >
                    <span className="text-4xl transition-transform group-hover:scale-110">📷</span>
                    <span className="font-black text-base">التقاط صورة بالتقريب</span>
                    <span className="text-[11px] text-slate-500 font-bold">استخدام كاميرا الجهاز الفورية</span>
                </button>

                <button
                    onClick={onSelectUpload}
                    className="p-5 rounded-2xl border-2 border-slate-200 hover:border-pink-500 bg-slate-50/50 hover:bg-pink-50/30 transition-all duration-300 flex flex-col items-center justify-center gap-3 text-slate-800 hover:text-pink-600 group"
                >
                    <span className="text-4xl transition-transform group-hover:scale-110">🖼️</span>
                    <span className="font-black text-base">رفع صورة من الجهاز</span>
                    <span className="text-[11px] text-slate-500 font-bold">اختيار صورة واضحة ومستقيمة</span>
                </button>
            </div>

            {/* Privacy Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed font-medium max-w-md mx-auto text-right space-y-1">
                <div className="flex items-center gap-1.5 font-black text-slate-800">
                    <span className="text-pink-500">🔒</span>
                    <span>خصوصيتك مهمة لدينا جداً:</span>
                </div>
                <p>
                    سيتم استخدام الصورة لغرض التحليل البصري التوعوي فقط وفق أعلى معايير الأمان والخصوصية الخاصة بالعيادة.
                </p>
            </div>
        </div>
    );
}
