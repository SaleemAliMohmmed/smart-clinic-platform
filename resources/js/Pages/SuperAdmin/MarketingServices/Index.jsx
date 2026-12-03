import React from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Index({ clinics = [], marketingServices = [] }) {
    const { flash } = usePage().props;

    // Initialize form mappings from current database values
    const form = useForm({
        mappings: marketingServices.reduce((acc, service) => {
            acc[service.key] = clinics
                .filter(c => Array.isArray(c.marketing_services) && c.marketing_services.includes(service.key))
                .map(c => c.id);
            return acc;
        }, {})
    });

    const handleCheckboxChange = (serviceKey, clinicId, checked) => {
        const currentList = form.data.mappings[serviceKey] || [];
        let newList;
        if (checked) {
            newList = [...currentList, clinicId];
        } else {
            newList = currentList.filter(id => id !== clinicId);
        }
        form.setData('mappings', {
            ...form.data.mappings,
            [serviceKey]: newList
        });
    };

    const handleSelectAll = (serviceKey, shouldSelect) => {
        const newList = shouldSelect ? clinics.map(c => c.id) : [];
        form.setData('mappings', {
            ...form.data.mappings,
            [serviceKey]: newList
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/super-admin/marketing-services/sync', {
            preserveScroll: true,
        });
    };

    // Helper to translate default clinic types to Arabic
    const getClinicTypeLabel = (type) => {
        if (type === 'beauty') return 'عيادة جلدية وتجميل';
        if (type === 'dental') return 'عيادة طب أسنان';
        if (type === 'womans_health') return 'عيادة صحة المرأة';
        return type;
    };

    return (
        <SuperAdminLayout>
            <Head title="إدارة الخدمات التسويقية" />

            <div className="space-y-6 text-right" dir="rtl">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-xl md:text-2xl font-black text-white">إدارة الخدمات التسويقية المركزية</h2>
                        <p className="text-xs text-slate-500 font-bold mt-1">تفعيل أو تعطيل الأدوات التسويقية التفاعلية للعيادات عبر لوحة التحكم المركزية.</p>
                    </div>
                </div>

                {/* Flash Messages */}
                {flash?.success && (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold animate-in fade-in slide-in-from-top-1 duration-200">
                        {flash.success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Services Cards Container */}
                    <div className="grid grid-cols-1 gap-8">
                        {marketingServices.map((service) => {
                            const isCheckedList = form.data.mappings[service.key] || [];

                            // Filter displayed clinics to only show matching eligible clinic types for each service
                            const displayedClinics = clinics.filter((clinic) => {
                                const types = clinic.clinic_types || [clinic.clinic_type];
                                if (service.key === 'ai_skin_analysis' || service.key === 'beauty_quiz' || service.key === 'beauty_mirror') {
                                    return types.some(t => ['beauty', 'dermatology', 'aesthetic'].includes(t)) || (clinic.clinic_type && clinic.clinic_type.includes('beauty'));
                                }
                                if (service.key === 'smile_makeover' || service.key === 'dental_quiz') {
                                    return types.some(t => t === 'dental') || (clinic.clinic_type && clinic.clinic_type.includes('dental'));
                                }
                                if (service.key === 'fertility_hub' || service.key === 'women_health_score') {
                                    return types.some(t => t === 'womans_health' || t === 'women') || (clinic.clinic_type && clinic.clinic_type.includes('woman'));
                                }
                                return true;
                            });

                            const serviceIcon = service.key === 'beauty_quiz' ? '✨' : service.key === 'smile_makeover' ? '🦷' : service.key === 'ai_skin_analysis' ? '🧴' : service.key === 'beauty_mirror' ? '🪞' : '🤰';

                            return (
                                <div 
                                    key={service.key}
                                    className="bg-slate-950 rounded-2xl border border-slate-800 p-6 md:p-8 space-y-6 transition-all duration-300 hover:border-slate-700/80 shadow-lg"
                                >
                                    {/* Service Header Info */}
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-800/80">
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">
                                                    {serviceIcon}
                                                </span>
                                                <h3 className="text-lg font-black text-white">{service.title}</h3>
                                            </div>
                                            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-3xl">
                                                {service.description}
                                            </p>
                                        </div>
                                        
                                        <div className="flex flex-wrap items-center gap-3.5">
                                            {/* Type Badge */}
                                            <span className="px-3.5 py-1.5 rounded-full text-[10px] font-black bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                                                النوع الموصى به: {getClinicTypeLabel(service.clinic_type)}
                                            </span>

                                            {/* Select All / None controls */}
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const ids = displayedClinics.map(c => c.id);
                                                        form.setData('mappings', {
                                                            ...form.data.mappings,
                                                            [service.key]: ids
                                                        });
                                                    }}
                                                    className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-400 hover:text-white hover:bg-slate-800 transition-all font-bold"
                                                >
                                                    تحديد الكل
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        form.setData('mappings', {
                                                            ...form.data.mappings,
                                                            [service.key]: []
                                                        });
                                                    }}
                                                    className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-400 hover:text-white hover:bg-slate-800 transition-all font-bold"
                                                >
                                                    إلغاء التحديد
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Clinics Checkbox Grid */}
                                    <div className="space-y-3">
                                        <h4 className="text-xs font-bold text-slate-400">اختر العيادات المتاحة التي تظهر لها هذه الخدمة:</h4>
                                        
                                        {displayedClinics.length === 0 ? (
                                            <p className="text-xs text-slate-600 font-bold py-4">لا توجد عيادات متوافقة حالياً مع نوع هذه الخدمة.</p>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                                {displayedClinics.map((clinic) => {
                                                    const isChecked = isCheckedList.includes(clinic.id);
                                                    const isRecommended = clinic.clinic_type === service.clinic_type || (clinic.clinic_types || []).includes(service.clinic_type);

                                                    return (
                                                        <label 
                                                            key={clinic.id}
                                                            className={`flex items-center gap-3.5 p-4 rounded-xl border cursor-pointer select-none transition-all duration-300 ${
                                                                isChecked 
                                                                    ? 'bg-indigo-600/5 border-indigo-500/30' 
                                                                    : 'bg-slate-900/50 border-slate-800 hover:bg-slate-900 hover:border-slate-800'
                                                            }`}
                                                        >
                                                            <input 
                                                                type="checkbox"
                                                                checked={isChecked}
                                                                onChange={(e) => handleCheckboxChange(service.key, clinic.id, e.target.checked)}
                                                                className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-600 focus:ring-offset-slate-950 h-5 w-5 cursor-pointer transition-all"
                                                            />
                                                            <div className="text-right flex-grow">
                                                                <span className={`text-xs font-black block transition-all ${isChecked ? 'text-white' : 'text-slate-300'}`}>
                                                                    {clinic.name}
                                                                </span>
                                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                                    <span className="text-[9px] text-slate-500 font-bold">
                                                                        النوع: {getClinicTypeLabel(clinic.clinic_type)}
                                                                    </span>
                                                                    {isRecommended && (
                                                                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-1.5 py-0.5 rounded font-black">
                                                                            متوافق
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Action buttons */}
                    <div className="pt-6 border-t border-slate-800 flex justify-end gap-3.5">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-2"
                        >
                            {form.processing ? (
                                <>
                                    <span>جاري الحفظ...</span>
                                    <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                </>
                            ) : (
                                <>
                                    <span>حفظ التغييرات 💾</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </SuperAdminLayout>
    );
}
