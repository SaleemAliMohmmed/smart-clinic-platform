import React from 'react';

export default function QuizHero({ quiz, onStart, primaryColor = '#0891b2' }) {
    return (
        <div className="w-full max-w-xl mx-auto bg-white rounded-3xl p-6 md:p-10 border border-slate-100 shadow-xl text-center dir-rtl animate-fadeIn">
            {/* Top Icon */}
            <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-4xl shadow-inner animate-pulse">
                🧪
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-black mb-3 border border-cyan-100">
                تقييم معلوماتك التوعوية 🦷
            </span>

            <h1 className="text-2xl md:text-4xl font-black text-slate-900 mb-3 leading-relaxed md:leading-[1.65]">
                {quiz?.title || 'اختبر معلوماتك عن صحة أسنانك 🧪'}
            </h1>

            <p className="text-sm md:text-base text-slate-600 mb-8 leading-relaxed font-medium">
                {quiz?.description || 'اختبار سريع من 10 أسئلة يساعدك على معرفة مدى معرفتك بأساسيات العناية بالأسنان.'}
            </p>

            {/* Badges Info */}
            <div className="grid grid-cols-3 gap-3 mb-8 text-xs font-bold text-slate-600">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center gap-1">
                    <span className="text-lg">⏱️</span>
                    <span>دقيقتان</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center gap-1">
                    <span className="text-lg">📋</span>
                    <span>10 أسئلة</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center gap-1">
                    <span className="text-lg">✨</span>
                    <span>نتيجة فورية</span>
                </div>
            </div>

            {/* Primary CTA */}
            <button
                onClick={onStart}
                className="w-full py-4 px-6 rounded-2xl text-white font-black text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, #0e7490)` }}
            >
                <span>ابدأ الاختبار الآن 🚀</span>
                <svg className="w-5 h-5 text-white fill-current transform rotate-180" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>

            <span className="block mt-4 text-xs font-bold text-slate-400">
                🔒 لا تحتاج إلى إنشاء حساب أو إدخال أي بيانات للبدء
            </span>
        </div>
    );
}
