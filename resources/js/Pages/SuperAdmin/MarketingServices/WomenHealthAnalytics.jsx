import React from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function WomenHealthAnalytics({ analytics, clinics, selectedClinicId }) {
    const {
        totalStarted = 0,
        totalCompleted = 0,
        averageScore = 0,
        totalLeads = 0,
        pdfDownloads = 0,
        whatsappSent = 0,
        bookingClicks = 0,
        conversionRate = 0,
        leads = []
    } = analytics || {};

    return (
        <SuperAdminLayout>
            <Head title="إحصائيات مؤشر صحة المرأة 🌸" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-8 dir-rtl text-right">
                
                {/* Top Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="space-y-1">
                        <span className="text-xs font-black px-3.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            Marketing Analytics 📊
                        </span>
                        <h1 className="text-2xl font-black text-slate-900">
                            🌸 مؤشر الوعي والعناية بصحة المرأة (Women's Health Score)
                        </h1>
                        <p className="text-slate-500 text-xs font-semibold">
                            تحليلات الأداء، إحصائيات التقييمات، تنزيل الـ PDF وإرسال الواتساب والـ Leads.
                        </p>
                    </div>

                    <Link
                        href={route('super-admin.marketing.index')}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
                    >
                        ← العودة لإدارة الخدمات
                    </Link>
                </div>

                {/* Key Metrics Cards Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">بدء التقييم</span>
                        <p className="text-2xl font-black text-slate-900">{totalStarted}</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">إكمال التقييم</span>
                        <p className="text-2xl font-black text-rose-700">{totalCompleted}</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">متوسط النتيجة</span>
                        <p className="text-2xl font-black text-amber-600">{averageScore}/100</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">عدد الـ Leads</span>
                        <p className="text-2xl font-black text-emerald-600">{totalLeads}</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">تنزيل PDF</span>
                        <p className="text-2xl font-black text-purple-600">{pdfDownloads}</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">WhatsApp</span>
                        <p className="text-2xl font-black text-emerald-600">{whatsappSent}</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">حجز موعد</span>
                        <p className="text-2xl font-black text-sky-600">{bookingClicks}</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400">نسبة التحويل</span>
                        <p className="text-2xl font-black text-rose-600">{conversionRate}%</p>
                    </div>
                </div>

                {/* Leads Data Table */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-black text-slate-900 text-base">سجل طلبات الدليل التوعوي (Leads)</h3>
                        <span className="text-xs text-slate-400 font-bold">إجمالي: {leads.length}</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead className="bg-slate-50 text-slate-500 font-black border-b border-slate-200">
                                <tr>
                                    <th className="p-4">الاسم</th>
                                    <th className="p-4">رقم الجوال</th>
                                    <th className="p-4">النتيجة</th>
                                    <th className="p-4">المستوى</th>
                                    <th className="p-4">العيادة</th>
                                    <th className="p-4">التاريخ</th>
                                    <th className="p-4">التقرير</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                                {leads.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="p-8 text-center text-slate-400 font-bold">
                                            لا توجد بيانات مسجلة بعد.
                                        </td>
                                    </tr>
                                ) : (
                                    leads.map((lead, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-4 font-black text-slate-900">{lead.name}</td>
                                            <td className="p-4 dir-ltr text-right">{lead.phone}</td>
                                            <td className="p-4 font-black text-rose-700">{lead.score} / 100</td>
                                            <td className="p-4">
                                                <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-black">
                                                    {lead.result_level}
                                                </span>
                                            </td>
                                            <td className="p-4">{lead.clinic?.name || '-'}</td>
                                            <td className="p-4 text-slate-400 text-[11px]">{new Date(lead.created_at).toLocaleDateString('ar-SA')}</td>
                                            <td className="p-4">
                                                {lead.pdf_path ? (
                                                    <a 
                                                        href={`/${lead.pdf_path}`} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="text-rose-600 font-black hover:underline"
                                                    >
                                                        تحميل 📄
                                                    </a>
                                                ) : '-'}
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
