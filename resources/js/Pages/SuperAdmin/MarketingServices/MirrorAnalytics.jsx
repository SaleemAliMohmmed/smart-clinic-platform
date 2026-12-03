import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';

export default function MirrorAnalytics({ clinics = [] }) {
    const [selectedClinic, setSelectedClinic] = useState(clinics[0]?.id || '');
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (selectedClinic) {
            fetchAnalytics(selectedClinic);
        }
    }, [selectedClinic]);

    const fetchAnalytics = (clinicId) => {
        setLoading(true);
        axios.get(`/api/beauty-mirror/analytics/${clinicId}`)
            .then(res => {
                if (res.data.success) {
                    setAnalytics(res.data.analytics);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to load mirror analytics:", err);
                setLoading(false);
            });
    };

    return (
        <SuperAdminLayout>
            <Head title="تحليلات مرآة التجميل الذكية" />

            <div className="space-y-8 text-right">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
                    <div>
                        <h2 className="text-2xl font-black text-white">إحصائيات مرآة التجميل الذكية (AI Mirror)</h2>
                        <p className="text-slate-400 text-xs mt-1">تتبع التفاعل الحقيقي للمستخدمين، وتصنيف درجة اهتمام العملاء المتوقعين (Leads).</p>
                    </div>

                    {/* Clinic Selector Dropdown */}
                    <div className="w-full md:w-64 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 block">اختر العيادة للمعاينة</label>
                        <select
                            value={selectedClinic}
                            onChange={(e) => setSelectedClinic(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs font-bold focus:outline-none focus:border-indigo-500 transition-colors"
                        >
                            <option value="" disabled>اختر العيادة...</option>
                            {clinics.map(clinic => (
                                <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <div className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-slate-400 text-xs font-bold">جاري تحميل البيانات...</p>
                    </div>
                ) : analytics ? (
                    <div className="space-y-8">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Total Sessions */}
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden flex items-center justify-between">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-500 block">إجمالي الجلسات</span>
                                    <h3 className="text-3xl font-black text-white">{analytics.total_sessions}</h3>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-slate-900 text-slate-400 flex items-center justify-center text-xl shrink-0">🪞</div>
                            </div>

                            {/* Camera vs Photo uploads */}
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden flex items-center justify-between">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-500 block">الكاميرا / رفع صورة</span>
                                    <h3 className="text-2xl font-black text-white">
                                        {analytics.camera_sessions} <span className="text-xs text-slate-500">/</span> {analytics.photo_uploads}
                                    </h3>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-slate-900 text-slate-400 flex items-center justify-center text-xl shrink-0">📷</div>
                            </div>

                            {/* Leads generated */}
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden flex items-center justify-between">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-500 block">العملاء المحتملين (Leads)</span>
                                    <h3 className="text-3xl font-black text-white">{analytics.total_leads}</h3>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-xl shrink-0">🎁</div>
                            </div>

                            {/* High-Intent leads */}
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden flex items-center justify-between">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-500 block">عملاء شديدي الاهتمام</span>
                                    <h3 className="text-3xl font-black text-amber-500 flex items-center gap-1.5">
                                        {analytics.high_intent_leads}
                                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full">🔥</span>
                                    </h3>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl shrink-0">🔥</div>
                            </div>
                        </div>

                        {/* Mid Section: Top Interests & Conversion */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            
                            {/* Top Interests Progress Bars */}
                            <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
                                <h3 className="font-bold text-white text-sm">التفضيلات والإجراءات الأكثر طلباً</h3>
                                <div className="space-y-4">
                                    {analytics.top_interests.map((interest) => (
                                        <div key={interest.key} className="space-y-1.5">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-slate-400 font-bold">{interest.percentage}% ({interest.count})</span>
                                                <span className="text-slate-300 font-black">{interest.label}</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                                                    style={{ width: `${interest.percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Conversion Rate Card */}
                            <div className="lg:col-span-4 bg-slate-950 rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col justify-center items-center text-center space-y-4">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">معدل التحويل (جلسة إلى عميل)</span>
                                <div className="relative w-32 h-32 flex items-center justify-center">
                                    {/* Radial progress ring */}
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="64" cy="64" r="54" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                                        <circle 
                                            cx="64" 
                                            cy="64" 
                                            r="54" 
                                            stroke="#4f46e5" 
                                            strokeWidth="8" 
                                            fill="transparent" 
                                            strokeDasharray={`${2 * Math.PI * 54}`}
                                            strokeDashoffset={`${2 * Math.PI * 54 * (1 - analytics.conversion_rate / 100)}`}
                                            className="transition-all duration-700"
                                        />
                                    </svg>
                                    <span className="absolute text-2xl font-black text-white">{analytics.conversion_rate}%</span>
                                </div>
                                <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                                    يمثل نسبة المستخدمين الذين أكملوا تجربة المرآة وسجلوا بياناتهم للحصول على كود الخصم والخطة العلاجية.
                                </p>
                            </div>
                        </div>

                        {/* Bottom Section: Leads & Intent Table */}
                        <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                            <div className="px-6 py-5 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                                <h3 className="font-bold text-white text-sm">بيانات العملاء وتقييم مدى اهتمامهم (Lead Intent)</h3>
                                <span className="px-2.5 py-1 rounded-full bg-slate-900 text-[10px] text-indigo-400 font-bold border border-indigo-500/20">
                                    ذكاء العملاء
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-right border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 bg-slate-950/20 text-xs text-slate-500 font-bold">
                                            <th className="px-6 py-4">الاسم الكامل</th>
                                            <th className="px-6 py-4">رقم الواتساب</th>
                                            <th className="px-6 py-4">البريد</th>
                                            <th className="px-6 py-4">الإجراء المهتمة به</th>
                                            <th className="px-6 py-4">التاريخ والوقت</th>
                                            <th className="px-6 py-4">مستوى الاهتمام</th>
                                            <th className="px-6 py-4">نتيجة المحاكاة</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/50 text-xs text-slate-300">
                                        {analytics.leads_detail.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="px-6 py-8 text-center text-slate-500 font-bold">
                                                    لم يسجل أي عميل من مرآة التجميل بعد.
                                                </td>
                                            </tr>
                                        ) : (
                                            analytics.leads_detail.map((lead) => (
                                                <tr key={lead.id} className="hover:bg-slate-900/30 transition-colors">
                                                    <td className="px-6 py-4 font-bold text-white">{lead.name}</td>
                                                    <td className="px-6 py-4 font-mono">
                                                        <a 
                                                            href={`https://wa.me/${lead.phone}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-emerald-400 hover:underline flex items-center justify-end gap-1"
                                                        >
                                                            <span>💬</span>
                                                            <span dir="ltr">{lead.phone}</span>
                                                        </a>
                                                    </td>
                                                    <td className="px-6 py-4 font-mono">{lead.email || '-'}</td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                                                            {lead.interest === 'skin_glow' && '✨ نضارة البشرة'}
                                                            {lead.interest === 'lip_enhancement' && '💋 فيلر الشفاه'}
                                                            {lead.interest === 'cheek_enhancement' && '😊 تحديد الخدين'}
                                                            {lead.interest === 'under_eye' && '👁️ علاج الهالات'}
                                                            {lead.interest === 'skin_evenness' && '🧴 توحيد البشرة'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-400">
                                                        {new Date(lead.created_at).toLocaleString('ar-SA')}
                                                    </td>
                                                    <td className="px-6 py-4 font-bold">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] ${
                                                            lead.score >= 71 
                                                                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                                                                : lead.score >= 36 
                                                                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                                                    : 'bg-slate-800 text-slate-400'
                                                        }`}>
                                                            {lead.intent} (نقاط: {lead.score})
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {lead.result_image_path ? (
                                                            <a 
                                                                href={`/${lead.result_image_path}`} 
                                                                target="_blank" 
                                                                rel="noopener noreferrer"
                                                                className="text-indigo-400 hover:underline font-bold"
                                                            >
                                                                معاينة 🖼️
                                                            </a>
                                                        ) : (
                                                            <span className="text-slate-500">غير متوفر</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20 text-slate-500 font-bold">
                        لم يتم العثور على أي تحليلات لهذه العيادة.
                    </div>
                )}
            </div>
        </SuperAdminLayout>
    );
}
