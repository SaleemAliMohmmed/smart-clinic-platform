import React, { useState } from 'react';
import ClinicLayout from '@/Layouts/ClinicLayout';
import { Head, usePage } from '@inertiajs/react';

export default function Contact() {
    const { clinic } = usePage().props;
    const clinicName = clinic?.name || 'العيادة';

    const primaryColor = clinic?.primary_color || '#6c4d9c';
    const secondaryColor = clinic?.secondary_color || '#dca72a';

    // Helper to convert hex to RGBA for focus ring glows
    const hexToRgba = (hex, alpha) => {
        if (!hex) return `rgba(108, 77, 156, ${alpha})`;
        const cleanHex = hex.replace('#', '');
        if (cleanHex.length === 3) {
            const r = parseInt(cleanHex.substring(0, 1).repeat(2), 16);
            const g = parseInt(cleanHex.substring(1, 2).repeat(2), 16);
            const b = parseInt(cleanHex.substring(2, 3).repeat(2), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
        const r = parseInt(cleanHex.substring(0, 2), 16);
        const g = parseInt(cleanHex.substring(2, 4), 16);
        const b = parseInt(cleanHex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        message: ''
    });

    const [isFocused, setIsFocused] = useState({
        name: false,
        phone: false,
        email: false,
        message: false
    });

    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setFormData({
            name: '',
            phone: '',
            email: '',
            message: ''
        });
    };

    return (
        <ClinicLayout>
            <Head title={`اتصل بنا - ${clinicName}`} />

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
                        <span className="text-sm">📅</span>
                        <span>حجز المواعيد والاستفسارات</span>
                    </div>

                    {/* High-Contrast Modern Headline */}
                    <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-white leading-relaxed md:leading-[1.65] tracking-tight">
                        تواصل معنا اليوم<br />
                        <span className="bg-gradient-to-r from-amber-200 via-pink-300 to-indigo-200 bg-clip-text text-transparent drop-shadow-md">
                            دعنا نساعدك في حجز استشارتك ✨
                        </span>
                    </h1>

                    {/* Subtitle */}
                    <p className="text-slate-300 text-sm md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        املأ النموذج أدناه وسيقوم فريق <strong className="text-white font-black">{clinicName}</strong> الطبي بالتواصل معك في أقرب وقت لتأكيد موعدك.
                    </p>
                </div>
            </section>

            {/* Colored separator */}
            <div className="h-1.5"
                 style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor}, ${primaryColor})` }} />

            <section className="py-20 bg-slate-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full blur-3xl -z-10 pointer-events-none"
                     style={{ background: `radial-gradient(circle, ${hexToRgba(primaryColor,'0.06')} 0%, transparent 70%)` }} />
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full blur-3xl -z-10 pointer-events-none"
                     style={{ background: `radial-gradient(circle, ${hexToRgba(secondaryColor,'0.05')} 0%, transparent 70%)` }} />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    {/* Removed old header — hero handles it now */}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start max-w-6xl mx-auto">
                        {/* Info cards — with brand colors inline */}
                        <div className="lg:col-span-4 space-y-5">
                            {[
                                { icon: '📞', label: 'الهاتف المباشر', value: clinic?.phone, dir: 'ltr' },
                                { icon: '✉️', label: 'البريد الإلكتروني', value: clinic?.email },
                            ].map((item, i) => (
                                <div key={i}
                                     className="group bg-white p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex gap-4 text-right shadow-sm"
                                     style={{ borderColor: hexToRgba(primaryColor,'0.10') }}
                                     onMouseEnter={e => e.currentTarget.style.borderColor = hexToRgba(primaryColor,'0.35')}
                                     onMouseLeave={e => e.currentTarget.style.borderColor = hexToRgba(primaryColor,'0.10')}>
                                    <div className="h-12 w-12 rounded-xl flex items-center justify-center text-xl shrink-0 border transition-all duration-300"
                                         style={{ backgroundColor: hexToRgba(primaryColor,'0.07'), borderColor: hexToRgba(primaryColor,'0.12') }}>
                                        {item.icon}
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-black text-slate-900 text-sm md:text-base">{item.label}</h4>
                                        <p className="text-slate-600 text-xs md:text-sm font-semibold" dir={item.dir}>{item.value}</p>
                                    </div>
                                </div>
                            ))}

                            {/* Addresses (Multi-address Card) */}
                            {((clinic?.address || '').split('\n').filter(Boolean)).map((addr, i) => (
                                <div key={`addr-${i}`}
                                     className="group bg-white p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex gap-4 text-right shadow-sm"
                                     style={{ borderColor: hexToRgba(primaryColor,'0.10') }}
                                     onMouseEnter={e => e.currentTarget.style.borderColor = hexToRgba(primaryColor,'0.35')}
                                     onMouseLeave={e => e.currentTarget.style.borderColor = hexToRgba(primaryColor,'0.10')}>
                                    <div className="h-12 w-12 rounded-xl flex items-center justify-center text-xl shrink-0 border transition-all duration-300"
                                         style={{ backgroundColor: hexToRgba(primaryColor,'0.07'), borderColor: hexToRgba(primaryColor,'0.12') }}>
                                        📍
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-black text-slate-900 text-sm md:text-base">
                                            {((clinic?.address || '').split('\n').filter(Boolean).length > 1) ? `العنوان الجغرافي (${i + 1})` : 'العنوان الجغرافي'}
                                        </h4>
                                        <p className="text-slate-600 text-xs md:text-sm font-semibold">{addr}</p>
                                    </div>
                                </div>
                            ))}

                            {/* Brand color mini-card */}
                            <div className="p-5 rounded-2xl text-white text-center space-y-2"
                                 style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor}88)` }}>
                                <div className="text-2xl">🕐</div>
                                <p className="text-xs font-black">ساعات العمل</p>
                                <p className="text-white/80 text-[11px] font-semibold">السبت – الخميس<br />8:00ص – 10:00م</p>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="lg:col-span-8 bg-white p-8 rounded-3xl border shadow-sm relative overflow-hidden"
                             style={{ borderColor: hexToRgba(primaryColor,'0.12') }}>
                            {/* Top accent */}
                            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
                                 style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})` }} />
                            {submitted ? (
                                <div className="text-center py-12 space-y-5">
                                    <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto shadow-sm">
                                        ✓
                                    </div>
                                    <h3 className="font-black text-2xl text-slate-900">تم إرسال طلبك بنجاح!</h3>
                                    <p className="text-slate-500 max-w-md mx-auto text-xs md:text-sm leading-relaxed font-medium">
                                        شكرًا لتواصلك معنا. سيقوم أحد أفراد فريقنا بالتواصل معك هاتفياً في غضون 24 ساعة لتنسيق وتأكيد موعد استشارتك.
                                    </p>
                                    <button 
                                        onClick={() => setSubmitted(false)}
                                        className="mt-4 px-6 py-2.5 rounded-xl text-white text-xs md:text-sm font-bold hover:scale-102 transition-all shadow-md cursor-pointer"
                                        style={{ 
                                            backgroundColor: primaryColor,
                                            boxShadow: `0 4px 12px ${hexToRgba(primaryColor, 0.25)}`
                                        }}
                                    >
                                        إرسال رسالة أخرى
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6 text-right relative z-10">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-1.5">
                                            <label className="block text-xs font-bold text-slate-700">الاسم بالكامل</label>
                                            <input 
                                                type="text" 
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                                onFocus={() => setIsFocused(prev => ({ ...prev, name: true }))}
                                                onBlur={() => setIsFocused(prev => ({ ...prev, name: false }))}
                                                placeholder="مثال: أحمد عبد الله"
                                                className="w-full px-4 py-3 rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 font-medium text-sm text-right"
                                                style={{ 
                                                    borderColor: isFocused.name ? primaryColor : '#cbd5e1',
                                                    boxShadow: isFocused.name ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                                }}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-xs font-bold text-slate-700">رقم الهاتف (جوالك)</label>
                                            <input 
                                                type="tel" 
                                                required
                                                value={formData.phone}
                                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                                onFocus={() => setIsFocused(prev => ({ ...prev, phone: true }))}
                                                onBlur={() => setIsFocused(prev => ({ ...prev, phone: false }))}
                                                placeholder="مثال: 05xxxxxxxx"
                                                className="w-full px-4 py-3 rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 font-semibold text-sm text-left"
                                                dir="ltr"
                                                style={{ 
                                                    borderColor: isFocused.phone ? primaryColor : '#cbd5e1',
                                                    boxShadow: isFocused.phone ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-bold text-slate-700">البريد الإلكتروني (اختياري)</label>
                                        <input 
                                            type="email" 
                                            value={formData.email}
                                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                                            onFocus={() => setIsFocused(prev => ({ ...prev, email: true }))}
                                            onBlur={() => setIsFocused(prev => ({ ...prev, email: false }))}
                                            placeholder="example@email.com"
                                            className="w-full px-4 py-3 rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 font-semibold text-sm text-left"
                                            dir="ltr"
                                            style={{ 
                                                borderColor: isFocused.email ? primaryColor : '#cbd5e1',
                                                boxShadow: isFocused.email ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                            }}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-bold text-slate-700">رسالتك أو تفاصيل الاستشارة</label>
                                        <textarea 
                                            rows="4"
                                            value={formData.message}
                                            onChange={(e) => setFormData({...formData, message: e.target.value})}
                                            onFocus={() => setIsFocused(prev => ({ ...prev, message: true }))}
                                            onBlur={() => setIsFocused(prev => ({ ...prev, message: false }))}
                                            placeholder="اكتب رسالتك أو استفسارك الطبي هنا..."
                                            className="w-full px-4 py-3 rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 font-medium text-sm text-right"
                                            style={{ 
                                                borderColor: isFocused.message ? primaryColor : '#cbd5e1',
                                                boxShadow: isFocused.message ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                            }}
                                        />
                                    </div>

                                    <button 
                                        type="submit"
                                        className="w-full py-4 rounded-xl text-white font-black text-xs md:text-sm hover:scale-102 transition-all shadow-md text-center cursor-pointer"
                                        style={{ 
                                            backgroundColor: primaryColor,
                                            boxShadow: `0 4px 14px ${hexToRgba(primaryColor, 0.3)}`
                                        }}
                                    >
                                        إرسال الطلب وتنسيق الاستشارة
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </ClinicLayout>
    );
}
