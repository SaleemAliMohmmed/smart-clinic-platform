import React from 'react';

export default function FaceValidationView({ isScanning, errorMessage, onRetry, primaryColor = '#d946ef' }) {
    if (isScanning) {
        return (
            <div className="space-y-6 text-center dir-rtl py-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-pink-50 border border-pink-100 flex items-center justify-center text-3xl animate-bounce shadow-inner">
                    🔍
                </div>
                <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 flex items-center justify-center gap-2">
                        <span>جاري فحص جودة الصورة والوجه...</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping" />
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                        يتم التحقق آلياً من وجود وجه بشري واضح وإضاءة مناسبة قبل بدء التحليل...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 text-center dir-rtl animate-shake">
            {/* Rejection Alert Header Icon */}
            <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center text-4xl shadow-inner">
                👤
            </div>

            <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-black text-slate-900">
                    لم نتمكن من كشف وجه واضح 📊
                </h3>
                <p className="text-sm text-slate-600 font-bold leading-relaxed max-w-md mx-auto">
                    {errorMessage || 'لم نتمكن من العثور على وجه واضح في الصورة. يرجى رفع صورة أمامية واضحة للوجه بإضاءة جيدة.'}
                </p>
            </div>

            {/* Quality Tips Box */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-right space-y-3 text-xs md:text-sm text-slate-700 max-w-md mx-auto">
                <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                    💡 نصائح للحصول على تحليل ناجح:
                </h4>
                <ul className="space-y-2 font-medium">
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>ارفعي صورة أمامية واضحة لشخص واحد فقط.</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>تأكدي من وجود إضاءة جيدة وعدم وجود ظلال كثيفة.</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>تجنبي الصور البعيدة جداً، أو المشوشة، أو المحجوبة.</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>تجنبي استخدام الفلاتر أو الماكياج الكثيف للنتائج الأفضل.</span>
                    </li>
                </ul>
            </div>

            <button
                onClick={onRetry}
                className="w-full max-w-md mx-auto py-4 px-6 rounded-2xl text-white font-black text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, #8b5cf6)` }}
            >
                <span>إعادة المحاولة والتقاط صورة أخرى 🔄</span>
            </button>
        </div>
    );
}
