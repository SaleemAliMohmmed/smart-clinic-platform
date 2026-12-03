import React from 'react';

export default function ImageValidator({ reason, onRetry, primaryColor = '#0891b2' }) {
    return (
        <div className="w-full max-w-lg mx-auto bg-white rounded-3xl p-6 md:p-8 border border-red-100 shadow-xl text-center dir-rtl animate-shake">
            {/* Warning Icon */}
            <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl shadow-inner">
                🦷
            </div>

            {/* Main Rejection Title */}
            <h2 className="text-2xl font-black text-slate-900 mb-3">
                نحتاج صورة تظهر الأسنان بوضوح 📊
            </h2>

            <p className="text-sm md:text-base text-slate-600 mb-6 leading-relaxed font-medium">
                لم نتمكن من كشف الأسنان الظاهرة بشكل كافٍ في هذه الصورة. يرجى رفع صورة أثناء الابتسام بحيث تظهر الأسنان الأمامية بوضوح للحصول على تحليل بصري دقيق.
            </p>

            {/* Educational Tips Card */}
            <div className="bg-slate-50 rounded-2xl p-4 md:p-5 mb-8 border border-slate-200/80 text-right">
                <h3 className="text-xs md:text-sm font-black text-slate-800 mb-3 flex items-center gap-2">
                    💡 نصائح للحصول على تحليل ناجح:
                </h3>
                <ul className="space-y-2 text-xs md:text-sm text-slate-600 font-medium">
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>ابتسمي بشكل واضح ومباشر للكاميرا.</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>اجعلي الأسنان الأمامية العلوية والسفلية ظاهرة.</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>استخدمي إضاءة جيدة وتجنبي الإضاءة الخلفية الشديدة.</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>تجنبي الصور البعيدة جداً أو الضبابية.</span>
                    </li>
                </ul>
            </div>

            {/* Retry Button */}
            <button
                onClick={onRetry}
                className="w-full py-4 px-6 rounded-2xl text-white font-black text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, #0e7490)` }}
            >
                <svg className="w-5 h-5 text-white fill-current" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
                <span>إعادة اختيار الصورة 🔄</span>
            </button>
        </div>
    );
}
