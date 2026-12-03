import React, { useState } from 'react';
import SkinAnalysisModal from './SkinAnalysisModal';

export default function HomeEmbeddedSkinAnalysisSection({ clinic, services = [], doctors = [] }) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const primaryColor   = clinic?.primary_color  || '#d946ef';
    const secondaryColor = clinic?.secondary_color || '#8b5cf6';

    const hexToRgba = (hex, alpha) => {
        if (!hex) return `rgba(217,70,239,${alpha})`;
        const c = hex.replace('#','');
        const r = parseInt(c.substring(0,2),16);
        const g = parseInt(c.substring(2,4),16);
        const b = parseInt(c.substring(4,6),16);
        return `rgba(${r},${g},${b},${alpha})`;
    };

    return (
        <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden dir-rtl">
            {/* Ambient Background Glows */}
            <div 
                className="absolute top-1/2 left-10 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
                style={{ backgroundColor: primaryColor }}
            />
            <div 
                className="absolute top-1/3 right-10 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none"
                style={{ backgroundColor: secondaryColor }}
            />

            <div className="max-w-7xl mx-auto">
                <div 
                    className="relative rounded-3xl md:rounded-[2.5rem] p-8 md:p-14 overflow-hidden border border-white/60 shadow-2xl backdrop-blur-xl"
                    style={{
                        background: `linear-gradient(135deg, ${hexToRgba(primaryColor, '0.08')} 0%, #ffffff 50%, ${hexToRgba(secondaryColor, '0.06')} 100%)`
                    }}
                >
                    {/* Top Decorative Sparkle Badge */}
                    <div className="flex justify-center md:justify-start mb-6">
                        <span 
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs md:text-sm font-black tracking-wide border shadow-sm"
                            style={{ 
                                backgroundColor: hexToRgba(primaryColor, '0.12'),
                                color: primaryColor,
                                borderColor: hexToRgba(primaryColor, '0.25')
                            }}
                        >
                            <span>✨ تجربة تجميلية ذكية ومبتكرة</span>
                            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: primaryColor }} />
                        </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        {/* Left Side (RTL Right Text Content) */}
                        <div className="lg:col-span-7 space-y-6 text-center md:text-right">
                            <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight tracking-tight">
                                حللي بشرتك بالذكاء الاصطناعي 🧴
                            </h2>

                            <p className="text-base md:text-xl font-bold text-slate-700 leading-relaxed max-w-2xl">
                                احصلي على تحليل بصري مبدئي لبشرتك خلال أقل من دقيقة، ودعي الذكاء الاصطناعي يحلل المؤشرات البصرية الظاهرة لمنحك توصيات عناية مخصصة.
                            </p>

                            <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                                ارفعي صورة واضحة لوجهك، واكتشفي مؤشرات الترطيب، توازن الدهون، مظهر المسام، والتجانس البصري دون أي تشخيص طبي.
                            </p>

                            {/* Action CTA & Micro Features */}
                            <div className="pt-4 space-y-4">
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="w-full sm:w-auto px-10 py-5 rounded-2xl text-white font-black text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.03] active:scale-95 flex items-center justify-center gap-3 mx-auto md:mx-0 group"
                                    style={{
                                        background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                        boxShadow: `0 12px 30px ${hexToRgba(primaryColor, '0.35')}`
                                    }}
                                >
                                    <span>ابدئي تحليل بشرتك الآن</span>
                                    <svg className="w-5 h-5 fill-current transition-transform group-hover:-translate-x-1" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>

                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-bold text-slate-600 pt-2">
                                    <span className="flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
                                        🔒 خصوصية وأمان تري
                                    </span>
                                    <span className="flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
                                        ⚡ نتيجة بصرية فورية
                                    </span>
                                    <span className="flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
                                        🤖 مدعوم بالذكاء الاصطناعي
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Right Side Visual Illustration Card */}
                        <div className="lg:col-span-5 relative">
                            <div className="relative mx-auto max-w-sm rounded-3xl p-6 bg-white border border-slate-100 shadow-2xl text-center space-y-5 transform hover:rotate-1 transition-transform duration-500">
                                {/* Visual Avatar Placeholder / Scanner Graphic */}
                                <div className="relative w-44 h-44 mx-auto rounded-3xl overflow-hidden border-4 border-slate-100 shadow-inner bg-gradient-to-tr from-pink-100 via-purple-50 to-indigo-100 flex items-center justify-center">
                                    <img
                                        src="/images/skin_face_scan_guide.jpg"
                                        alt="Face Scan Guide"
                                        className="w-full h-full object-cover"
                                    />
                                    {/* Scan Overlay Lines */}
                                    <div className="absolute inset-0 border-2 border-dashed border-pink-400/80 rounded-3xl animate-pulse pointer-events-none" />
                                    <div 
                                        className="absolute inset-x-0 z-20 h-1.5 rounded-full shadow-[0_0_20px_#ec4899,0_0_10px_#f472b6] animate-[scan_2.5s_infinite_ease-in-out] pointer-events-none"
                                        style={{ background: 'linear-gradient(90deg, transparent 0%, #f472b6 25%, #ec4899 50%, #f472b6 75%, transparent 100%)' }}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl">
                                        <span>مؤشر الترطيب الظاهر</span>
                                        <span className="text-pink-600 font-black">74%</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl">
                                        <span>توازن الدهون السطحية</span>
                                        <span className="text-purple-600 font-black">82%</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl">
                                        <span>مظهر المسام</span>
                                        <span className="text-indigo-600 font-black">68%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Skin Analysis Main Experience Modal */}
            {isModalOpen && (
                <SkinAnalysisModal
                    clinic={clinic}
                    services={services}
                    doctors={doctors}
                    onClose={() => setIsModalOpen(false)}
                    primaryColor={primaryColor}
                    secondaryColor={secondaryColor}
                />
            )}
        </section>
    );
}
