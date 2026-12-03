import React from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ clinics }) {
    
    const handleDelete = (id, name) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف عيادة "${name}"؟ سيؤدي ذلك لحذف كافة البيانات والرسائل التابعة لها نهائياً.`)) {
            router.delete(`/super-admin/clinics/${id}`);
        }
    };

    return (
        <SuperAdminLayout>
            <Head title="إدارة العيادات" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-right">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-white">العيادات المشتركة</h2>
                        <p className="text-slate-400 text-sm mt-1">عرض وتعديل وحذف العيادات النشطة وإضافة عيادات جديدة ديناميكياً.</p>
                    </div>
                    <Link 
                        href="/super-admin/clinics/create"
                        className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 shrink-0"
                    >
                        ➕ إضافة عيادة جديدة
                    </Link>
                </div>

                {/* Table container */}
                <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-right border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 bg-slate-950/20 text-xs text-slate-500 font-bold">
                                    <th className="px-6 py-4">العيادة</th>
                                    <th className="px-6 py-4">الرابط الفرعي (Slug)</th>
                                    <th className="px-6 py-4">الألوان الثيم</th>
                                    <th className="px-6 py-4">بيانات التواصل</th>
                                    <th className="px-6 py-4 text-center">العمليات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50 text-sm text-slate-300">
                                {clinics.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-500 text-xs">
                                            لا توجد عيادات مسجلة حالياً. اضغط على "إضافة عيادة جديدة" للبدء.
                                        </td>
                                    </tr>
                                ) : (
                                    clinics.map((clinic) => (
                                        <tr key={clinic.id} className="hover:bg-slate-900/30 transition-colors">
                                            {/* Name / Logo */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {clinic.logo_path ? (
                                                        <img src={clinic.logo_path} alt={clinic.name} className="h-10 w-10 rounded-lg object-cover bg-slate-800" />
                                                    ) : (
                                                        <div className="h-10 w-10 rounded-lg flex items-center justify-center font-bold text-white text-md shadow-md shrink-0"
                                                             style={{ background: `linear-gradient(135deg, ${clinic.primary_color}, ${clinic.secondary_color})` }}>
                                                            {clinic.name.charAt(0)}
                                                        </div>
                                                    )}
                                                    <span className="font-bold text-white">{clinic.name}</span>
                                                </div>
                                            </td>

                                            {/* Slug Link */}
                                            <td className="px-6 py-4">
                                                <a 
                                                    href={`/${clinic.slug}`} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500 hover:text-indigo-400 font-mono text-xs transition-all duration-300"
                                                    dir="ltr"
                                                >
                                                    /{clinic.slug} <span>↗</span>
                                                </a>
                                            </td>

                                            {/* Colors */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                                        <span className="h-3 w-3 rounded-full border border-slate-700" style={{ backgroundColor: clinic.primary_color }} />
                                                        <span className="font-mono">{clinic.primary_color}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                                        <span className="h-3 w-3 rounded-full border border-slate-700" style={{ backgroundColor: clinic.secondary_color }} />
                                                        <span className="font-mono">{clinic.secondary_color}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Contact */}
                                            <td className="px-6 py-4 text-xs space-y-1 text-slate-400">
                                                <p className="flex items-center gap-1">
                                                    <span>📞</span> <span dir="ltr">{clinic.phone || 'غير محدد'}</span>
                                                </p>
                                                <p className="flex items-center gap-1">
                                                    <span>✉️</span> <span>{clinic.email || 'غير محدد'}</span>
                                                </p>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Link 
                                                        href={`/super-admin/clinics/${clinic.id}/edit`}
                                                        className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-300 text-xs font-bold transition-all"
                                                    >
                                                        تعديل
                                                    </Link>
                                                    <button 
                                                        onClick={() => handleDelete(clinic.id, clinic.name)}
                                                        className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/60 hover:text-red-300 text-slate-300 text-xs font-bold transition-all"
                                                    >
                                                        حذف
                                                    </button>
                                                </div>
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
