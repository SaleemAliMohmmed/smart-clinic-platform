import React from 'react';

export default function RecommendationSection({ scores, services, onSelectService }) {
    const colorScore = scores?.colorConsistency || 75;
    const alignScore = scores?.visibleAlignment || 70;

    return (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl text-right dir-rtl space-y-5">
            <div>
                <span className="text-xs font-black text-cyan-600 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-100">
                    خيارات تعليمية مخصصة 💡
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">
                    خيارات يمكنك مناقشتها مع طبيب الأسنان
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                    بناءً على مؤشرات الصورة، إليك فئات الخدمات التعليمية المتوفرة بالعيادة لمناقشتها في الاستشارة.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Recommendation 1: Whitening */}
                <div className="bg-gradient-to-br from-cyan-50 to-sky-50/50 p-5 rounded-2xl border border-cyan-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <div className="text-3xl mb-3">✨</div>
                        <h4 className="text-base font-black text-slate-900 mb-1">
                            خيارات تبييض الأسنان
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            {colorScore < 80 
                                ? "يمكنك مناقشة عروض وتطبيقات التبييض بالعيادة لتجانس أكثر في لون الأسنان الظاهر." 
                                : "خيارات المحافظة على نضارة وتبييض الأسنان مع الطبيب."}
                        </p>
                    </div>
                    <button
                        onClick={() => onSelectService('تبييض الأسنان الاحترافي')}
                        className="mt-4 w-full py-2.5 px-3 rounded-xl bg-white hover:bg-cyan-600 text-cyan-700 hover:text-white font-bold text-xs border border-cyan-200 shadow-sm transition-colors"
                    >
                        استكشاف خيارات التبييض ←
                    </button>
                </div>

                {/* Recommendation 2: Orthodontics */}
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50/50 p-5 rounded-2xl border border-purple-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <div className="text-3xl mb-3">🦷</div>
                        <h4 className="text-base font-black text-slate-900 mb-1">
                            خيارات تقويم الأسنان
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            {alignScore < 75 
                                ? "يمكن للطبيب تقييم انتظام الأسنان الظاهر ومناقشة التقويم الشفاف Invisalign." 
                                : "استشارة تقويم الأسنان وتعديل الإطباق الرقمي."}
                        </p>
                    </div>
                    <button
                        onClick={() => onSelectService('تقويم الأسنان و Invisalign')}
                        className="mt-4 w-full py-2.5 px-3 rounded-xl bg-white hover:bg-purple-600 text-purple-700 hover:text-white font-bold text-xs border border-purple-200 shadow-sm transition-colors"
                    >
                        استكشاف التقويم الشفاف ←
                    </button>
                </div>

                {/* Recommendation 3: Hollywood Smile Design */}
                <div className="bg-gradient-to-br from-amber-50 to-yellow-50/50 p-5 rounded-2xl border border-amber-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <div className="text-3xl mb-3">😁</div>
                        <h4 className="text-base font-black text-slate-900 mb-1">
                            تصميم الابتسامة (الفينير)
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            تعرفي على تقنيات عدسات الفينير الرقمية وتصميم الابتسامة المتوافقة مع ملامح الوجه.
                        </p>
                    </div>
                    <button
                        onClick={() => onSelectService('تجميل وتصميم الابتسامة (فينير ولومينير)')}
                        className="mt-4 w-full py-2.5 px-3 rounded-xl bg-white hover:bg-amber-600 text-amber-800 hover:text-white font-bold text-xs border border-amber-200 shadow-sm transition-colors"
                    >
                        استكشاف تصميم الابتسامة ←
                    </button>
                </div>
            </div>
        </div>
    );
}
