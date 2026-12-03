import React from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard({ stats, latestSessions }) {
    return (
        <SuperAdminLayout>
            <Head title="لوحة التحكم الإحصائية" />

            <div className="space-y-8">
                {/* Intro */}
                <div className="text-right">
                    <h2 className="text-2xl md:text-3xl font-black text-white">أهلاً بك في لوحة الإدارة</h2>
                    <p className="text-slate-400 text-sm mt-1">نظرة عامة على نشاط المنصة وإحصاءات الاستشارات الطبية الحالية.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Clinics Card */}
                    <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 relative overflow-hidden flex items-center justify-between shadow-xl">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl" />
                        <div className="space-y-1 text-right relative z-10">
                            <span className="text-xs font-bold text-slate-500 uppercase">العيادات المشتركة</span>
                            <h3 className="text-3xl md:text-4xl font-black text-white">{stats.total_clinics}</h3>
                        </div>
                        <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-3xl shrink-0">
                            🏥
                        </div>
                    </div>

                    {/* Sessions Card */}
                    <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 relative overflow-hidden flex items-center justify-between shadow-xl">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
                        <div className="space-y-1 text-right relative z-10">
                            <span className="text-xs font-bold text-slate-500 uppercase">جلسات المحادثة</span>
                            <h3 className="text-3xl md:text-4xl font-black text-white">{stats.total_sessions}</h3>
                        </div>
                        <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-3xl shrink-0">
                            💬
                        </div>
                    </div>

                    {/* Messages Card */}
                    <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 relative overflow-hidden flex items-center justify-between shadow-xl">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl" />
                        <div className="space-y-1 text-right relative z-10">
                            <span className="text-xs font-bold text-slate-500 uppercase">إجمالي الرسائل</span>
                            <h3 className="text-3xl md:text-4xl font-black text-white">{stats.total_messages}</h3>
                        </div>
                        <div className="h-14 w-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-3xl shrink-0">
                            🩺
                        </div>
                    </div>
                </div>

                {/* Latest Sessions Section */}
                <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                    <div className="px-6 py-5 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                        <h3 className="font-bold text-white text-base">آخر الاستشارات الطبية</h3>
                        <span className="px-2.5 py-1 rounded-full bg-slate-800 text-[10px] text-slate-400 font-bold">تحديث فوري</span>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-right border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 bg-slate-950/20 text-xs text-slate-500 font-bold">
                                    <th className="px-6 py-4">اسم العميل</th>
                                    <th className="px-6 py-4">العيادة</th>
                                    <th className="px-6 py-4">رقم الهاتف</th>
                                    <th className="px-6 py-4">نوع الاستشارة</th>
                                    <th className="px-6 py-4">التاريخ والوقت</th>
                                    <th className="px-6 py-4">الحالة</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50 text-sm text-slate-300">
                                {latestSessions.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-slate-500 text-xs">
                                            لا توجد جلسات محادثة مسجلة بعد.
                                        </td>
                                    </tr>
                                ) : (
                                    latestSessions.map((session) => (
                                        <tr key={session.id} className="hover:bg-slate-900/30 transition-colors">
                                            <td className="px-6 py-4 font-bold text-white">{session.customer_name}</td>
                                            <td className="px-6 py-4 text-slate-400">{session.clinic?.name || 'غير محدد'}</td>
                                            <td className="px-6 py-4 font-mono text-xs" dir="ltr">{session.phone_number}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                                    session.consultation_type === 'quick' 
                                                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                                                        : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                                }`}>
                                                    {session.consultation_type === 'quick' ? 'سريعة' : 'ذكية'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-slate-400 text-xs">
                                                {new Date(session.created_at).toLocaleString('ar-SA')}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                    نشطة
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </SuperAdminLayout>
    );
}
