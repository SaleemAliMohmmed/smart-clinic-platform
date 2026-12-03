import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function SuperAdminLayout({ children }) {
    const { auth } = usePage().props;
    const userName = auth?.user?.name || 'المدير العام';
    const { url } = usePage();

    const isActive = (path) => {
        return url.startsWith(path);
    };

    const linkClass = (path) => {
        const base = "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ";
        return isActive(path)
            ? base + "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
            : base + "text-slate-400 hover:bg-slate-800 hover:text-white";
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row" dir="rtl">
            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-slate-950 border-l border-slate-800 flex flex-col shrink-0">
                {/* Logo Section */}
                <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white text-xl shadow-md">
                        ⚙️
                    </div>
                    <div>
                        <h2 className="font-black text-md leading-tight text-white">إدارة المنصة</h2>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Super Admin SaaS</span>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex-grow p-4 space-y-2">
                    <Link href="/super-admin/dashboard" className={linkClass('/super-admin/dashboard')}>
                        <span className="text-lg">📊</span>
                        <span>لوحة الإحصائيات</span>
                    </Link>
                    
                    <Link href="/super-admin/clinics" className={linkClass('/super-admin/clinics')}>
                        <span className="text-lg">🏥</span>
                        <span>إدارة العيادات</span>
                    </Link>

                    <Link href="/super-admin/branches" className={linkClass('/super-admin/branches')}>
                        <span className="text-lg">📍</span>
                        <span>إدارة الفروع</span>
                    </Link>

                    <Link href="/super-admin/marketing-services" className={linkClass('/super-admin/marketing-services')}>
                        <span className="text-lg">📢</span>
                        <span>إدارة الخدمات التسويقية</span>
                    </Link>
                </nav>

                {/* Bottom User Area */}
                <div className="p-4 border-t border-slate-800 bg-slate-950/50">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="h-9 w-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-300">
                            👤
                        </div>
                        <div className="text-right overflow-hidden">
                            <h4 className="font-bold text-xs text-white truncate">{userName}</h4>
                            <span className="text-[10px] text-slate-500">المدير العام</span>
                        </div>
                    </div>
                    
                    <Link 
                        href="/logout" 
                        method="post" 
                        as="button" 
                        className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-slate-800 hover:bg-red-900/40 hover:text-red-300 text-slate-400 transition-colors text-center block"
                    >
                        تسجيل الخروج
                    </Link>
                </div>
            </aside>

            {/* Main Area */}
            <div className="flex-grow flex flex-col min-w-0">
                {/* Top Navbar */}
                <header className="h-16 bg-slate-950 border-b border-slate-800 px-6 flex items-center justify-between shrink-0">
                    <h1 className="font-black text-lg text-white">بوابة التحكم المركزية</h1>
                    <div className="flex items-center gap-4 text-xs">
                        <span className="text-slate-400">التوقيت المحلي:</span>
                        <span className="bg-slate-800 px-3 py-1 rounded-md font-mono text-slate-300" dir="ltr">
                            {new Date().toLocaleDateString('ar-SA')}
                        </span>
                    </div>
                </header>

                {/* Content Container */}
                <main className="flex-grow p-6 md:p-8 overflow-y-auto">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
