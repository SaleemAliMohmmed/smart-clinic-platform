import React from 'react';
import { Link } from '@inertiajs/react';

const hexToRgba = (hex, alpha) => {
    if (!hex) return `rgba(13, 148, 136, ${alpha})`;
    const r = parseInt(hex.slice(1, 3), 16) || 13;
    const g = parseInt(hex.slice(3, 5), 16) || 148;
    const b = parseInt(hex.slice(5, 7), 16) || 136;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function HomeDentalMarketingSection({ clinic }) {
    if (!clinic) return null;

    const primaryColor = clinic?.primary_color || '#0d9488';
    const secondaryColor = clinic?.secondary_color || '#0284c7';
    const slug = clinic?.slug || 'default';

    const getLink = (path) => `/${slug}${path}`;

    return (
        <section className="py-20 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 relative overflow-hidden text-white dir-rtl text-right">
            {/* Ambient Background Lights */}
            <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
                 style={{ backgroundColor: primaryColor }} />
            <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
                 style={{ backgroundColor: secondaryColor }} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                
                {/* Header Badge & Title */}
                <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black px-4 py-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 text-teal-300 shadow-md">
                        <span>أحدث التقنيات والخدمات التسويقية للأسنان</span>
                        <span>✨</span>
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-white leading-tight">
                        الأدوات التفاعلية والتشخيص الذكي لأسنانك 🦷
                    </h2>
                    <p className="text-slate-400 text-sm md:text-base font-medium max-w-2xl mx-auto">
                        احصل على تقييم فوري لابتسامتك وتحديد الخطة العلاجية والتجميلية الأنسب لك بدقة الذكاء الاصطناعي وبخطوات بسيطة!
                    </p>
                </div>

                {/* 3D Glassmorphic Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    
                    {/* Card 1: Smile Profile (Smile Score) */}
                    <div className="group relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 hover:border-teal-500/50 transition-all duration-500 hover:-translate-y-2 shadow-2xl flex flex-col justify-between overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-sky-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-right" />

                        <div className="space-y-5">
                            <div className="flex items-center justify-between">
                                <div className="w-14 h-14 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-3xl shadow-inner text-teal-400">
                                    🦷
                                </div>
                                <span className="text-[10px] font-black px-3 py-1 rounded-full bg-teal-400/10 text-teal-300 border border-teal-400/20">
                                    ذكاء اصطناعي 🤖
                                </span>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-xl font-black text-white group-hover:text-teal-300 transition-colors">
                                    تحليل ملف الابتسامة (Smile Profile)
                                </h3>
                                <p className="text-slate-400 text-xs md:text-sm leading-relaxed font-medium">
                                    ارفع صورة ابتسامتك وسيقوم المحلل الذكي بقياس التناسق، درجة البياض، ونسبة الاستقامة مع إعطائك نصائح مجانية مخصصة.
                                </p>
                            </div>

                            <ul className="space-y-2 pt-2 text-xs text-slate-300 font-semibold">
                                <li className="flex items-center gap-2">
                                    <span className="text-teal-400 font-bold">✓</span>
                                    <span>تحليل فوري تناسق وبياض الأسنان</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-teal-400 font-bold">✓</span>
                                    <span>تقرير طبي مخصص وسري 100%</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-teal-400 font-bold">✓</span>
                                    <span>خصم خاص على جلسة التبييض والنضارة</span>
                                </li>
                            </ul>
                        </div>

                        <div className="pt-8">
                            <Link
                                href={getLink('/smile-score')}
                                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-teal-500 to-sky-600 hover:from-teal-400 hover:to-sky-500 text-white font-black text-xs md:text-sm shadow-lg flex items-center justify-center gap-2 transition-all duration-300 group-hover:shadow-teal-500/25"
                            >
                                <span>جرب تحليل الابتسامة مجاناً</span>
                                <span>←</span>
                            </Link>
                        </div>
                    </div>

                    {/* Card 2: Treatment Finder */}
                    <div className="group relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 hover:border-sky-500/50 transition-all duration-500 hover:-translate-y-2 shadow-2xl flex flex-col justify-between overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-indigo-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-right" />

                        <div className="space-y-5">
                            <div className="flex items-center justify-between">
                                <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-3xl shadow-inner text-sky-400">
                                    🩺
                                </div>
                                <span className="text-[10px] font-black px-3 py-1 rounded-full bg-sky-400/10 text-sky-300 border border-sky-400/20">
                                    تشخيص فوري ⚡
                                </span>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-xl font-black text-white group-hover:text-sky-300 transition-colors">
                                    ما العلاج المناسب لي؟ (Treatment Finder)
                                </h3>
                                <p className="text-slate-400 text-xs md:text-sm leading-relaxed font-medium">
                                    أجب عن أسئلة تفاعلية سريعة لمعرفة إن كنت تحتاج زراعة، تقويم شفاف، ابتسامة هوليود، أو علاجات جذور متقدمة.
                                </p>
                            </div>

                            <ul className="space-y-2 pt-2 text-xs text-slate-300 font-semibold">
                                <li className="flex items-center gap-2">
                                    <span className="text-sky-400 font-bold">✓</span>
                                    <span>مكتشف العلاج الدقيق بـ 3 دُقائق</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-sky-400 font-bold">✓</span>
                                    <span>تقدير ميزانية الخطة والخيارات البديلة</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-sky-400 font-bold">✓</span>
                                    <span>توصيات الاستشاري المختص</span>
                                </li>
                            </ul>
                        </div>

                        <div className="pt-8">
                            <Link
                                href={getLink('/treatment-finder')}
                                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-black text-xs md:text-sm shadow-lg flex items-center justify-center gap-2 transition-all duration-300 group-hover:shadow-sky-500/25"
                            >
                                <span>ابدأ كاشف العلاج الآن</span>
                                <span>←</span>
                            </Link>
                        </div>
                    </div>

                </div>

            </div>
        </section>
    );
}
