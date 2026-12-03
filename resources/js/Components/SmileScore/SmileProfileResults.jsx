import React from 'react';
import SmileMetric from './SmileMetric';
import RecommendationSection from './RecommendationSection';

export default function SmileProfileResults({ 
    scores, 
    metadata,
    previewUrl, 
    clinic, 
    doctors, 
    services, 
    onOpenLeadModal,
    onDoctorConsultClick,
    primaryColor = '#0891b2' 
}) {
    const symmetryVal = scores?.symmetry || 82;
    const colorVal = scores?.colorConsistency || 75;
    const alignVal = scores?.visibleAlignment || 70;
    const visVal = scores?.visibility || 88;

    const getScoreLabel = (score) => {
        if (score >= 85) return { text: 'ممتاز بصرياً ✨', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
        if (score >= 75) return { text: 'جيد جداً 👍', color: 'text-cyan-600 bg-cyan-50 border-cyan-200' };
        if (score >= 65) return { text: 'متوسط ⚖️', color: 'text-amber-600 bg-amber-50 border-amber-200' };
        return { text: 'يستحق التقييم 🩺', color: 'text-rose-600 bg-rose-50 border-rose-200' };
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6 dir-rtl">
            {/* Top Card - Smile Profile Summary */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl relative overflow-hidden">
                {/* Accent Top Bar */}
                <div 
                    className="absolute top-0 right-0 left-0 h-2"
                    style={{ background: `linear-gradient(90deg, ${primaryColor}, #0284c7)` }}
                />

                <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
                    {/* User Smile Snapshot */}
                    <div className="relative shrink-0">
                        <img 
                            src={previewUrl} 
                            alt="Your Smile Profile" 
                            className="w-28 h-28 md:w-32 md:h-32 rounded-3xl object-cover border-4 border-white shadow-lg ring-1 ring-slate-200"
                        />
                        <span className="absolute -bottom-2 -left-2 bg-emerald-500 text-white rounded-full p-1.5 shadow-md">
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        </span>
                    </div>

                    <div className="text-center md:text-right flex-grow">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                            <span className="inline-block px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-black border border-cyan-100">
                                تقرير تعليمي بصري 🦷
                            </span>
                            {metadata?.whiteness_grade && (
                                <span className="inline-block px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-black border border-amber-200">
                                    درجة البياض: {metadata.whiteness_grade}
                                </span>
                            )}
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-1">
                            ملف ابتسامتك (Smile Profile)
                        </h2>
                        <p className="text-xs md:text-sm text-slate-500 font-medium">
                            المؤشرات التالية مبنية على التحليل البصري الهيكلي بالذكاء الاصطناعي للعيادة.
                        </p>
                    </div>
                </div>

                {metadata?.clinical_notes && (
                    <div className="mb-6 p-4.5 rounded-2xl bg-cyan-50/70 border border-cyan-200 text-right space-y-1">
                        <div className="flex items-center gap-2 text-cyan-900 font-black text-xs md:text-sm">
                            <span>✨ التقييم السريري الذكي المباشر:</span>
                        </div>
                        <p className="text-xs md:text-sm text-cyan-800 font-medium leading-relaxed">
                            {metadata.clinical_notes}
                        </p>
                    </div>
                )}

                {/* Educational Visual Indicators */}
                <div className="space-y-5 border-t border-slate-100 pt-6">
                    {/* Indicator 1: Symmetry */}
                    <SmileMetric
                        title="تناسق الابتسامة"
                        subtitle="مؤشر بصري للتناسق الهندسي بين زوايا الفم وخط الأسنان الظاهر."
                        score={symmetryVal}
                        badge={getScoreLabel(symmetryVal)}
                        barColor="from-cyan-500 to-teal-500"
                    />

                    {/* Indicator 2: Color Consistency */}
                    <SmileMetric
                        title="تجانس لون الأسنان الظاهر"
                        subtitle="مؤشر بصري لمدى تجانس السطوع واللون بين الأسنان الأمامية الظاهرة."
                        score={colorVal}
                        badge={getScoreLabel(colorVal)}
                        barColor="from-emerald-500 to-cyan-500"
                    />

                    {/* Indicator 3: Visible Alignment */}
                    <SmileMetric
                        title="انتظام الأسنان الظاهر"
                        subtitle="مؤشر بصري لانتظام واستقامة حواف الأسنان الظاهرة في الصورة."
                        score={alignVal}
                        badge={getScoreLabel(alignVal)}
                        barColor="from-sky-500 to-indigo-500"
                    />

                    {/* Indicator 4: Visibility */}
                    <SmileMetric
                        title="وضوح الابتسامة في الصورة"
                        subtitle="مؤشر جودة الإضاءة ووضوح الأسنان الأمامية المكتشفة."
                        score={visVal}
                        badge={getScoreLabel(visVal)}
                        barColor="from-indigo-500 to-purple-500"
                    />
                </div>

                {/* Medical Disclaimer Alert */}
                <div className="mt-8 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 leading-relaxed flex items-start gap-3">
                    <span className="text-base text-amber-500 shrink-0">ℹ️</span>
                    <span>
                        <strong>تنبيـه مهم:</strong> هذه المؤشرات هي نتائج تحليل بصري تفاعلي لأغراض تعليمية واستكشافية فقط، ولا تُعد تشخيصاً طبياً أو تقييماً لجمال الشخص. نوصي دائماً بحجز موعد استشارة مع طبيب الأسنان لفحص فموي دقيق.
                    </span>
                </div>
            </div>

            {/* Personalized Recommendations Based on Indicators */}
            <RecommendationSection 
                scores={scores} 
                services={services}
                onSelectService={(svcName) => onOpenLeadModal(svcName)}
            />

            {/* CTA Buttons - Connect to Doctor AI & Booking */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl text-center space-y-4">
                <h3 className="text-xl md:text-2xl font-black">
                    هل تريدين من طبيبنا مراجعة النتيجة؟ 🩺
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                    تحدثي فوراً مع المساعد الذكي لطبيب الأسنان لمناقشة الخيارات المناسبة لكِ، أو أرسلي النتيجة لحجز موعد استشارة مباشر.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <button
                        onClick={onDoctorConsultClick}
                        className="py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-sm md:text-base shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2"
                    >
                        <span>💬 اسألي طبيب الأسنان</span>
                    </button>

                    <button
                        onClick={() => onOpenLeadModal()}
                        className="py-3.5 px-6 rounded-2xl text-white font-black text-sm md:text-base shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2"
                        style={{ background: primaryColor }}
                    >
                        <span>📅 أرسلي النتيجة للواتساب واحجزي</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
