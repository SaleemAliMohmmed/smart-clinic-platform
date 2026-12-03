import React from 'react';
import ClinicLayout from '@/Layouts/ClinicLayout';
import { Head, usePage } from '@inertiajs/react';

const ServiceIcon = ({ src, title }) => {
    const [error, setError] = React.useState(false);
    if (error || !src) return <span className="text-3xl">🩺</span>;
    const url = src.startsWith('http') || src.startsWith('/') ? src : `/${src}`;
    return <img src={url} alt={title} className="h-full w-full object-cover" onError={() => setError(true)} />;
};

export default function Services({ services = [] }) {
    const { clinic } = usePage().props;
    const clinicName    = clinic?.name || 'العيادة';
    const primaryColor  = clinic?.primary_color  || '#6c4d9c';
    const secondaryColor = clinic?.secondary_color || '#dca72a';

    const hexToRgba = (hex, alpha) => {
        if (!hex) return `rgba(108,77,156,${alpha})`;
        const c = hex.replace('#','');
        const r = parseInt(c.substring(0,2),16);
        const g = parseInt(c.substring(2,4),16);
        const b = parseInt(c.substring(4,6),16);
        return `rgba(${r},${g},${b},${alpha})`;
    };

    return (
        <ClinicLayout>
            <Head title={`خدماتنا - ${clinicName}`} />

            {/* ══════════════════════════════════════
                HERO BANNER — Modern Luxury Aesthetic
            ══════════════════════════════════════ */}
            <section className="relative overflow-hidden py-24 md:py-32 bg-slate-950 text-white">
                {/* Dark Luxury Backdrop */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 opacity-95" />
                
                {/* Glowing Ambient Light Orbs */}
                <div
                    className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-30 blur-3xl pointer-events-none"
                    style={{ background: primaryColor }}
                />
                <div
                    className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full opacity-25 blur-3xl pointer-events-none"
                    style={{ background: secondaryColor }}
                />

                {/* Decorative Glass Rings */}
                <div className="absolute top-1/2 right-10 -translate-y-1/2 w-80 h-80 rounded-full border border-white/10 pointer-events-none hidden md:block" />
                <div className="absolute top-1/2 left-10 -translate-y-1/2 w-60 h-60 rounded-full border border-white/5 pointer-events-none hidden md:block" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-5">
                    {/* Glassmorphism Badge */}
                    <div className="inline-flex items-center gap-2 text-xs font-black px-5 py-2 rounded-full bg-white/10 backdrop-blur-xl text-white border border-white/20 shadow-2xl">
                        <span className="w-2.5 h-2.5 rounded-full bg-pink-400 animate-ping" />
                        <span>باقة خدماتنا الطبية والتجميلية ✨</span>
                    </div>

                    {/* High-Contrast Modern Headline */}
                    <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-white leading-relaxed md:leading-[1.65] tracking-tight">
                        رعاية استثنائية مصممة خصيصاً<br />
                        <span className="bg-gradient-to-r from-amber-200 via-pink-300 to-indigo-200 bg-clip-text text-transparent drop-shadow-md">
                            لتلبية احتياجاتك الصحية والجمالية
                        </span>
                    </h1>

                    {/* Subtitle */}
                    <p className="text-slate-300 text-sm md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        نقدم في <strong className="text-white font-black">{clinicName}</strong> مجموعة واسعة من الخدمات الطبية والتجميلية المتميزة بأعلى مستويات الجودة والاحترافية.
                    </p>
                </div>
            </section>

            {/* Colored separator bar */}
            <div className="h-1.5"
                 style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor}, ${primaryColor})` }} />

            {/* ══════════════════════════════════════
                SERVICES GRID
            ══════════════════════════════════════ */}
            <section className="py-20 bg-slate-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full blur-3xl -z-10 pointer-events-none"
                     style={{ background: `radial-gradient(circle, ${hexToRgba(primaryColor,'0.07')} 0%, transparent 70%)` }} />
                <div className="absolute bottom-0 left-0 w-[350px] h-[350px] rounded-full blur-3xl -z-10 pointer-events-none"
                     style={{ background: `radial-gradient(circle, ${hexToRgba(secondaryColor,'0.06')} 0%, transparent 70%)` }} />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    {services.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 max-w-xl mx-auto space-y-4 shadow-sm">
                            <span className="text-6xl block">🩺</span>
                            <h3 className="font-black text-lg text-slate-800">لا توجد خدمات متاحة حالياً</h3>
                            <p className="text-slate-500 text-sm font-medium">يرجى معاودة الزيارة لاحقاً أو الاتصال بنا مباشرة.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {services.map((service, idx) => (
                                <div key={service.id}
                                     className="group p-8 rounded-3xl bg-white border transition-all duration-300 hover:shadow-2xl flex flex-col md:flex-row gap-6 text-right items-start relative overflow-hidden animate-fade-in-up"
                                     style={{ borderColor: hexToRgba(primaryColor,'0.10'), animationDelay: `${idx * 80}ms` }}>

                                    {/* Right side colored bar (always visible) */}
                                    <div className="absolute top-0 bottom-0 right-0 w-1 rounded-full transition-all duration-300"
                                         style={{ backgroundColor: hexToRgba(primaryColor,'0.20') }} />
                                    <div className="absolute top-0 bottom-0 right-0 w-1 rounded-full scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-top"
                                         style={{ backgroundColor: primaryColor }} />

                                    {/* Bottom accent line */}
                                    <div className="absolute bottom-0 right-0 left-0 h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-right"
                                         style={{ backgroundColor: secondaryColor }} />

                                    {/* Icon Box */}
                                    <div className="h-16 w-16 min-w-[4rem] rounded-2xl flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 overflow-hidden shrink-0 border"
                                         style={{ backgroundColor: hexToRgba(primaryColor,'0.08'), borderColor: hexToRgba(primaryColor,'0.15') }}>
                                        <ServiceIcon src={service.icon_path} title={service.title} />
                                    </div>

                                    <div className="space-y-3">
                                        <h3 className="font-bold text-xl text-slate-900 transition-colors duration-200"
                                            onMouseEnter={e => e.currentTarget.style.color = primaryColor}
                                            onMouseLeave={e => e.currentTarget.style.color = ''}>
                                            {service.title}
                                        </h3>
                                        <p className="text-slate-600 leading-relaxed text-sm md:text-base font-medium">
                                            {service.description}
                                        </p>
                                        {/* Mini colored tag */}
                                        <span className="text-[10px] font-black px-3 py-1 rounded-full inline-block"
                                              style={{ backgroundColor: hexToRgba(secondaryColor,'0.10'), color: secondaryColor }}>
                                            خدمة طبية متخصصة
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </ClinicLayout>
    );
}
