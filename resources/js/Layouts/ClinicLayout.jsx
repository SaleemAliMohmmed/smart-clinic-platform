import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import ChatWidget from '@/Components/ChatWidget';

export default function ClinicLayout({ children }) {
    const { clinic } = usePage().props;
    const { url } = usePage();
    const [isTermsOpen, setIsTermsOpen] = useState(false);
    const [logoError, setLogoError] = useState(false);
    const [footerLogoError, setFooterLogoError] = useState(false);
    const [hoveredNav, setHoveredNav] = useState(null);
    const [hoveredFooter, setHoveredFooter] = useState(null);

    const primaryColor   = clinic?.primary_color  || '#6c4d9c';
    const secondaryColor = clinic?.secondary_color || '#dca72a';

    const hexToRgba = (hex, alpha) => {
        if (!hex) return `rgba(108,77,156,${alpha})`;
        const c = hex.replace('#','');
        const r = parseInt(c.substring(0,2),16);
        const g = parseInt(c.substring(2,4),16);
        const b = parseInt(c.substring(4,6),16);
        return `rgba(${r},${g},${b},${alpha})`;
    };

    // Fallback defaults if clinic data is missing
    const clinicName = clinic?.name || 'العيادة الافتراضية';
    const phone = clinic?.phone || '+966 50 000 0000';
    const email = clinic?.email || 'contact@clinic.com';
    const address = clinic?.address || 'العنوان غير محدد';
    const termsText = clinic?.terms_conditions_text || 'الشروط والأحكام الافتراضية للعيادة.';

    // Helper to check if link is active
    const isActive = (path) => {
        const slug = clinic?.slug || '';
        const fullPath = `/${slug}${path === '/' ? '' : path}`;
        return url === fullPath || url === `${fullPath}/`;
    };

    const navLinkClass = (path) => {
        const base = "transition-all duration-300 pb-1.5 text-sm md:text-base font-semibold ";
        return isActive(path) ? base : base;
    };

    const navLinkStyle = (path, key) => {
        const active = isActive(path);
        const hovered = hoveredNav === key;
        if (active) {
            return {
                backgroundColor: primaryColor,
                color: '#ffffff',
                padding: '7px 16px',
                borderRadius: '999px',
                fontWeight: '700',
                fontSize: '0.875rem',
                boxShadow: `0 4px 14px ${hexToRgba(primaryColor,'0.35')}`,
                transition: 'all 0.25s ease',
                transform: 'translateY(0)',
            };
        }
        if (hovered) {
            return {
                backgroundColor: hexToRgba(primaryColor,'0.08'),
                color: primaryColor,
                padding: '7px 16px',
                borderRadius: '999px',
                fontWeight: '700',
                fontSize: '0.875rem',
                border: `1.5px solid ${hexToRgba(primaryColor,'0.25')}`,
                transform: 'translateY(-2px)',
                boxShadow: `0 6px 20px ${hexToRgba(primaryColor,'0.15')}`,
                transition: 'all 0.25s ease',
            };
        }
        return {
            backgroundColor: 'transparent',
            color: '#475569',
            padding: '7px 16px',
            borderRadius: '999px',
            fontWeight: '600',
            fontSize: '0.875rem',
            border: '1.5px solid transparent',
            transition: 'all 0.25s ease',
            transform: 'translateY(0)',
        };
    };

    const getLink = (path) => {
        const slug = clinic?.slug || 'default';
        return `/${slug}${path === '/' ? '' : path}`;
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans" dir="rtl">
            {/* Header / Premium Glassmorphic Navbar */}
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100/80 shadow-md transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    {/* Logo/Clinic Name */}
                    <div className="flex items-center gap-3">
                        <Link href={getLink('/')} className="flex items-center gap-2.5 group">
                            {clinic?.logo_path && !logoError ? (
                                <img src={clinic.logo_path.startsWith('/') ? clinic.logo_path : `/${clinic.logo_path}`} alt={clinicName} className="h-10 w-auto object-contain transition-transform group-hover:scale-105" onError={() => setLogoError(true)} />
                            ) : (
                                <>
                                    <div className="h-11 w-11 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-md transition-transform group-hover:scale-105"
                                         style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}>
                                        {clinicName.charAt(0)}
                                    </div>
                                    <span className="font-black text-lg md:text-xl text-slate-900 group-hover:text-primary transition-colors duration-300">
                                        {clinicName}
                                    </span>
                                </>
                            )}
                        </Link>
                    </div>

                    {/* Navigation links (Desktop only) */}
                    <nav className="hidden lg:flex items-center gap-1">
                        {[
                            { path: '/',         label: 'الرئيسية' },
                            { path: '/services', label: 'الخدمات' },
                            { path: '/team',     label: 'فريق العمل' },
                            { path: '/contact',  label: 'اتصل بنا' },
                        ].map(({ path, label }) => (
                            <Link
                                key={path}
                                href={getLink(path)}
                                style={navLinkStyle(path, path)}
                                onMouseEnter={() => setHoveredNav(path)}
                                onMouseLeave={() => setHoveredNav(null)}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>

                    {/* Left Actions (Phone, Language) */}
                    <div className="flex items-center gap-3">
                        {/* Phone Link */}
                        <a href={`tel:${phone}`} className="flex items-center gap-2 font-bold text-slate-700 hover:text-slate-900 transition-colors">
                            <span className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 shadow-sm hover:scale-105 transition-transform">
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M6.62 10.79a15.15 15.15 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.11-.27 11.36 11.36 0 0 0 3.58 1.28 1 1 0 0 1 .89.99V20a1 1 0 0 1-1 1A16 16 0 0 1 3 5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 .99.89 11.36 11.36 0 0 0 1.28 3.58 1 1 0 0 1-.27 1.11l-2.2 2.2z" />
                                </svg>
                            </span>
                            <span dir="ltr" className="hidden sm:inline text-sm font-semibold">{phone}</span>
                        </a>

                        {/* Language Selector */}
                        <button className="h-9 w-9 rounded-xl border border-slate-200 text-xs font-black text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center">
                            EN
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-grow">
                {children}
            </main>

            {/* Footer / Premium Dark Footprint */}
            <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-16 pb-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-72 h-72 rounded-full blur-3xl -z-10" style={{ backgroundColor: hexToRgba(primaryColor, '0.05') }} />
                <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full blur-3xl -z-10" style={{ backgroundColor: hexToRgba(secondaryColor, '0.05') }} />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-right">
                        {/* Column 1: Info & Brand */}
                        <div className="space-y-5">
                            <div className="flex items-center gap-2">
                                {clinic?.logo_path && !footerLogoError ? (
                                    <img src={clinic.logo_path.startsWith('/') ? clinic.logo_path : `/${clinic.logo_path}`} alt={clinicName} className="h-8 w-auto object-contain" onError={() => setFooterLogoError(true)} />
                                ) : (
                                    <>
                                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: secondaryColor }} />
                                        <h3 className="text-white font-black text-lg">{clinicName}</h3>
                                    </>
                                )}
                            </div>
                            <p className="text-slate-400 text-xs md:text-sm leading-relaxed max-w-sm font-medium">
                                مجمع طبي متكامل ملتزم بتقديم أرقى مستويات الرعاية الصحية والتجميلية باستخدام أحدث التقنيات وأفضل الكوادر الطبية والاستشارية المؤهلة عالمياً.
                            </p>
                            {/* Social media animated SVG buttons */}
                            <div className="flex gap-3 pt-2 justify-start">
                                <a href="#" className="h-9.5 w-9.5 rounded-full bg-slate-900 border border-slate-800 hover:border-primary text-slate-400 hover:text-primary flex items-center justify-center hover:scale-110 shadow-md hover:shadow-primary/10 transition-all duration-300"
                                   style={{ '--hover-color': primaryColor }}
                                   onMouseEnter={e => e.currentTarget.style.borderColor = primaryColor}
                                   onMouseLeave={e => e.currentTarget.style.borderColor = ''}>
                                    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                                    </svg>
                                </a>
                                <a href="#" className="h-9.5 w-9.5 rounded-full bg-slate-900 border border-slate-800 hover:border-primary text-slate-400 hover:text-primary flex items-center justify-center hover:scale-110 shadow-md hover:shadow-primary/10 transition-all duration-300"
                                   onMouseEnter={e => e.currentTarget.style.borderColor = primaryColor}
                                   onMouseLeave={e => e.currentTarget.style.borderColor = ''}>
                                    <svg className="w-4.5 h-4.5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                                    </svg>
                                </a>
                                <a href="#" className="h-9.5 w-9.5 rounded-full bg-slate-900 border border-slate-800 hover:border-primary text-slate-400 hover:text-primary flex items-center justify-center hover:scale-110 shadow-md hover:shadow-primary/10 transition-all duration-300"
                                   onMouseEnter={e => e.currentTarget.style.borderColor = primaryColor}
                                   onMouseLeave={e => e.currentTarget.style.borderColor = ''}>
                                    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                                        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
                                    </svg>
                                </a>
                            </div>

                            {/* App Download Badges */}
                            <div className="flex flex-wrap gap-3 pt-4 justify-start">
                                {/* App Store */}
                                <a href="#" className="group flex items-center gap-3 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-500 text-white rounded-xl px-4 py-2 transition-all duration-300 hover:scale-105 shadow-lg active:scale-95">
                                    <svg className="w-6 h-6 fill-current text-white shrink-0 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 384 512">
                                        <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 60 21.6 114.6c15.8 40.5 48.6 96.6 84.7 96.6 22.8 0 37.3-15.6 68.6-15.6 30.6 0 43 15.6 68 15.6 36.6 0 66.8-51.5 83.4-96.6 10.4-28 17.6-57.5 20.9-88-42.3-15.6-72.3-51.5-72.5-95.4zM245.9 83c25.4-30.8 21.6-67.6 20.9-75-23.1 1.4-53.1 16.1-67.6 32.9-14.7 17.3-24.9 44.9-20.9 74.3 26 1.9 52.4-14.8 67.6-32.2z"/>
                                    </svg>
                                    <div className="text-right">
                                        <p className="text-[9px] text-slate-300 font-bold uppercase tracking-wider leading-none mb-1 group-hover:text-white transition-colors">Download on the</p>
                                        <p className="text-sm font-black tracking-wide leading-none text-white">App Store</p>
                                    </div>
                                </a>
                                {/* Google Play */}
                                <a href="#" className="group flex items-center gap-3 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-500 text-white rounded-xl px-4 py-2 transition-all duration-300 hover:scale-105 shadow-lg active:scale-95">
                                    <svg className="w-6 h-6 shrink-0 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24">
                                        <path fill="#EA4335" d="M3.609 1.814L13.783 12 3.609 22.186A2.22 2.22 0 0 1 3 20.59V3.41c0-.629.219-1.218.609-1.596z"/>
                                        <path fill="#4285F4" d="M13.783 12L3.609 1.814C3.999 1.436 4.588 1.217 5.217 1.217c.563 0 1.106.177 1.558.498l10.408 6.009L13.783 12z"/>
                                        <path fill="#FBBC04" d="M17.183 7.724l3.709 2.14a2.22 2.22 0 0 1 0 3.712l-3.709 2.141L13.783 12l3.4-4.276z"/>
                                        <path fill="#34A853" d="M13.783 12l3.4 4.276-10.408 6.009A2.83 2.83 0 0 1 5.217 22.78c-.629 0-1.218-.219-1.608-.596L13.783 12z"/>
                                    </svg>
                                    <div className="text-right">
                                        <p className="text-[9px] text-slate-300 font-bold uppercase tracking-wider leading-none mb-1 group-hover:text-white transition-colors">GET IT ON</p>
                                        <p className="text-sm font-black tracking-wide leading-none text-white">Google Play</p>
                                    </div>
                                </a>
                            </div>
                        </div>

                        {/* Column 2: Quick Links */}
                        <div className="space-y-4">
                            <h4 className="text-white font-bold text-sm pr-3"
                                style={{ borderRight: `3px solid ${primaryColor}` }}>روابط سريعة</h4>
                            <ul className="space-y-1.5 text-xs md:text-sm">
                                {[
                                    { key: 'home',     path: '/',         label: 'الصفحة الرئيسية', type: 'link' },
                                    { key: 'services', path: '/services', label: 'الخدمات الطبية والتجميلية', type: 'link' },
                                    { key: 'team',     path: '/team',     label: 'كادر الأطباء والاستشاريين', type: 'link' },
                                    { key: 'terms',    path: null,        label: 'الشروط والتعهد الطبي', type: 'button' },
                                ].map(({ key, path, label, type }) => {
                                    const isHovered = hoveredFooter === key;
                                    const linkStyle = {
                                        color: isHovered ? primaryColor : '#94a3b8',
                                        transform: isHovered ? 'translateX(-6px)' : 'translateX(0)',
                                        paddingRight: isHovered ? '10px' : '0px',
                                        borderRight: isHovered ? `2px solid ${secondaryColor}` : '2px solid transparent',
                                        transition: 'all 0.22s ease',
                                        display: 'block',
                                        paddingTop: '4px',
                                        paddingBottom: '4px',
                                        textShadow: isHovered ? `0 0 16px ${hexToRgba(primaryColor,'0.40')}` : 'none',
                                    };
                                    return (
                                        <li key={key}>
                                            {type === 'link' ? (
                                                <Link
                                                    href={getLink(path)}
                                                    style={linkStyle}
                                                    onMouseEnter={() => setHoveredFooter(key)}
                                                    onMouseLeave={() => setHoveredFooter(null)}
                                                >
                                                    {label}
                                                </Link>
                                            ) : (
                                                <button
                                                    onClick={() => setIsTermsOpen(true)}
                                                    style={linkStyle}
                                                    className="text-right w-full"
                                                    onMouseEnter={() => setHoveredFooter(key)}
                                                    onMouseLeave={() => setHoveredFooter(null)}
                                                >
                                                    {label}
                                                </button>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        {/* Column 3: Contact */}
                        <div className="space-y-4">
                            <h4 className="text-white font-bold text-sm border-r-2 border-primary pr-2">معلومات التواصل</h4>
                            <ul className="space-y-3.5 text-xs md:text-sm text-slate-400">
                                <li className="flex items-center gap-3">
                                    <span className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-primary shadow">📞</span>
                                    <span dir="ltr" className="font-semibold text-slate-300">{phone}</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-primary shadow">✉️</span>
                                    <span className="text-slate-300">{email}</span>
                                </li>
                                {((address || '').split('\n').filter(Boolean)).map((addr, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <span className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-primary shadow shrink-0">📍</span>
                                        <span className="text-slate-300 leading-relaxed">{addr}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-slate-900 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 font-bold gap-3">
                        <p>© {new Date().getFullYear()} {clinicName}. جميع الحقوق محفوظة.</p>
                        <div className="flex gap-4">
                            <button onClick={() => setIsTermsOpen(true)} className="hover:text-slate-400">سياسة الخصوصية</button>
                            <span>|</span>
                            <button onClick={() => setIsTermsOpen(true)} className="hover:text-slate-400">تعهد الاستشارة</button>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Terms and Conditions Modal */}
            {isTermsOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all duration-300">
                    <div 
                        className="fixed inset-0"
                        onClick={() => setIsTermsOpen(false)}
                    />
                    
                    <div className="bg-white rounded-2xl shadow-2xl z-10 max-w-lg w-full overflow-hidden border border-slate-100 flex flex-col max-h-[85vh] text-right animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="font-black text-slate-900 text-base md:text-lg">الشروط والأحكام - {clinicName}</h3>
                            <button 
                                onClick={() => setIsTermsOpen(false)}
                                className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-6 py-6 overflow-y-auto text-slate-600 leading-relaxed text-sm md:text-base text-justify whitespace-pre-line font-medium">
                            {termsText}
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
                            <button
                                onClick={() => setIsTermsOpen(false)}
                                className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-xs md:text-sm hover:scale-102 transition-all shadow-md shadow-primary/20"
                            >
                                موافق ومتابعة
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Floating AI Chatbot Widget */}
            <ChatWidget />
        </div>
    );
}
