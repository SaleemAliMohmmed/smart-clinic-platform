import React, { useState } from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, useForm, router } from '@inertiajs/react';

export default function BranchesIndex({ branches = [], clinics = [], selectedClinicId }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBranch, setEditingBranch] = useState(null);
    const [filterClinicId, setFilterClinicId] = useState(selectedClinicId || '');

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        clinic_id: '',
        name: '',
        city: 'جدة',
        address: '',
        hours: 'السبت - الخميس: 9 ص - 9 م',
        phone: '',
        google_maps_url: '',
        image: null,
        is_open_now: true,
        is_active: true,
        sort_order: 1,
    });

    const openCreateModal = () => {
        reset();
        clearErrors();
        setEditingBranch(null);
        if (filterClinicId) {
            setData('clinic_id', filterClinicId);
        } else if (clinics.length > 0) {
            setData('clinic_id', clinics[0].id);
        }
        setIsModalOpen(true);
    };

    const openEditModal = (branch) => {
        reset();
        clearErrors();
        setEditingBranch(branch);
        setData({
            clinic_id: branch.clinic_id,
            name: branch.name,
            city: branch.city || 'جدة',
            address: branch.address,
            hours: branch.hours || 'السبت - الخميس: 9 ص - 9 م',
            phone: branch.phone || '',
            google_maps_url: branch.google_maps_url || '',
            image: null,
            is_open_now: Boolean(branch.is_open_now),
            is_active: Boolean(branch.is_active),
            sort_order: branch.sort_order || 1,
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingBranch(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (editingBranch) {
            post(route('super-admin.branches.update', editingBranch.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('super-admin.branches.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (branch) => {
        if (confirm(`هل أنت تأكد من إرادتك لحذف فرع "${branch.name}"؟`)) {
            router.delete(route('super-admin.branches.destroy', branch.id));
        }
    };

    const handleFilterChange = (e) => {
        const value = e.target.value;
        setFilterClinicId(value);
        router.get(route('super-admin.branches.index'), { clinic_id: value }, { preserveState: true });
    };

    return (
        <SuperAdminLayout>
            <Head title="إدارة فروع العيادات 📍" />

            <div className="py-2 space-y-6 dir-rtl text-right">
                
                {/* Header Banner */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-lg">
                    <div className="space-y-1">
                        <span className="text-[10px] font-black px-3.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            Branch Management 📍
                        </span>
                        <h1 className="text-xl md:text-2xl font-black text-white">
                            إدارة فروع العيادات وتحديد مواقعها
                        </h1>
                        <p className="text-slate-400 text-xs font-medium">
                            إضافة، تعديل وتخصيص الفروع لكل عيادة لتظهر حصرياً في صفحة الهبوط الخاصة بها.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2"
                    >
                        <span>📍 إضافة فرع جديد</span>
                    </button>
                </div>

                {/* Filter Bar */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <span className="text-xs font-bold text-slate-300 shrink-0">تصفية حسب العيادة:</span>
                        <select
                            value={filterClinicId}
                            onChange={handleFilterChange}
                            className="w-full sm:w-64 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-100 focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                        >
                            <option value="">جميع العيادات ({clinics.length})</option>
                            {clinics.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name} ({c.clinic_type || 'عامة'})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="text-xs text-slate-400 font-bold">
                        إجمالي الفروع المعروضة: <span className="font-black text-white">{branches.length}</span>
                    </div>
                </div>

                {/* Data Table */}
                <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead className="bg-slate-900/90 text-slate-400 font-black border-b border-slate-800">
                                <tr>
                                    <th className="p-4">الصورة والفرع</th>
                                    <th className="p-4">العيادة المرتبطة</th>
                                    <th className="p-4">المدينة والعنوان</th>
                                    <th className="p-4">أوقات العمل</th>
                                    <th className="p-4">رقم التواصل</th>
                                    <th className="p-4">الحالة</th>
                                    <th className="p-4 text-center">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/80 font-semibold text-slate-300">
                                {branches.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="p-12 text-center text-slate-500 font-bold">
                                            لا توجد فروع مضافة حالياً. اضغط على "إضافة فرع جديد" لإضافة أول فرع!
                                        </td>
                                    </tr>
                                ) : (
                                    branches.map((b) => (
                                        <tr key={b.id} className="hover:bg-slate-900/50 transition-colors">
                                            
                                            {/* Branch Image & Name */}
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center text-slate-400 font-bold">
                                                        {b.image_path ? (
                                                            <img src={`/${b.image_path}`} alt={b.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span>🏥</span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black text-white text-sm">{b.name}</h4>
                                                        <span className="text-[10px] text-slate-500">ترتيب: #{b.sort_order}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Clinic */}
                                            <td className="p-4">
                                                <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[11px] font-black">
                                                    {b.clinic?.name || 'غير محدد'}
                                                </span>
                                            </td>

                                            {/* City & Address */}
                                            <td className="p-4">
                                                <div className="space-y-0.5">
                                                    <span className="font-black text-slate-200">{b.city}</span>
                                                    <p className="text-[11px] text-slate-400 line-clamp-1">{b.address}</p>
                                                </div>
                                            </td>

                                            {/* Hours */}
                                            <td className="p-4 text-[11px] text-slate-400 font-bold">
                                                {b.hours}
                                            </td>

                                            {/* Phone */}
                                            <td className="p-4 dir-ltr text-right text-[11px] font-bold text-slate-300">
                                                {b.phone || '-'}
                                            </td>

                                            {/* Status */}
                                            <td className="p-4">
                                                <div className="flex flex-col gap-1 items-start">
                                                    {b.is_open_now ? (
                                                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black">
                                                            مفتوح الآن 🟢
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-black">
                                                            مغلق 🔴
                                                        </span>
                                                    )}

                                                    {b.is_active ? (
                                                        <span className="text-[10px] text-emerald-400 font-bold">✓ ظاهر بالهبوط</span>
                                                    ) : (
                                                        <span className="text-[10px] text-slate-500 font-bold">مخفي</span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(b)}
                                                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-[11px] transition-colors"
                                                    >
                                                        تعديل ✏️
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(b)}
                                                        className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-black text-[11px] transition-colors"
                                                    >
                                                        حذف 🗑️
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

            {/* Create / Edit Modal Dialog */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md dir-rtl text-right animate-in fade-in duration-200">
                    <div className="bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col text-slate-100">
                        
                        {/* Modal Header */}
                        <div className="p-6 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
                            <h3 className="font-black text-white text-lg">
                                {editingBranch ? '✏️ تعديل بيانات الفرع' : '📍 إضافة فرع جديد'}
                            </h3>
                            <button
                                onClick={closeModal}
                                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 font-bold flex items-center justify-center hover:bg-slate-700 transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal Form Content */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-grow">
                            
                            {/* Clinic Select */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-black text-slate-300">
                                    العيادة المرتبطة بالفرع <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={data.clinic_id}
                                    onChange={(e) => setData('clinic_id', e.target.value)}
                                    required
                                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-white focus:ring-2 focus:ring-indigo-600"
                                >
                                    <option value="">-- اختر العيادة --</option>
                                    {clinics.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name} ({c.clinic_type || 'عامة'})
                                        </option>
                                    ))}
                                </select>
                                {errors.clinic_id && <p className="text-red-400 text-[11px] font-bold">{errors.clinic_id}</p>}
                            </div>

                            {/* Branch Name & City */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-black text-slate-300">
                                        اسم الفرع <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="مثال: فرع الخالدية بجدة"
                                        required
                                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:ring-2 focus:ring-indigo-600 placeholder-slate-600"
                                    />
                                    {errors.name && <p className="text-red-400 text-[11px] font-bold">{errors.name}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-black text-slate-300">
                                        المدينة <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.city}
                                        onChange={(e) => setData('city', e.target.value)}
                                        placeholder="مثال: جدة، الرياض، الدمام"
                                        required
                                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:ring-2 focus:ring-indigo-600 placeholder-slate-600"
                                    />
                                    {errors.city && <p className="text-red-400 text-[11px] font-bold">{errors.city}</p>}
                                </div>
                            </div>

                            {/* Detailed Address */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-black text-slate-300">
                                    العنوان التفصيلي <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    placeholder="مثال: حي الخالدية، طريق الأمير سلطان"
                                    required
                                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:ring-2 focus:ring-indigo-600 placeholder-slate-600"
                                />
                                {errors.address && <p className="text-red-400 text-[11px] font-bold">{errors.address}</p>}
                            </div>

                            {/* Hours & Phone */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-black text-slate-300">
                                        أوقات العمل
                                    </label>
                                    <input
                                        type="text"
                                        value={data.hours}
                                        onChange={(e) => setData('hours', e.target.value)}
                                        placeholder="السبت - الخميس: 9 ص - 9 م"
                                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:ring-2 focus:ring-indigo-600 placeholder-slate-600"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-black text-slate-300">
                                        رقم الهاتف / التواصل
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="05xxxxxxx"
                                        dir="ltr"
                                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:ring-2 focus:ring-indigo-600 text-right placeholder-slate-600"
                                    />
                                </div>
                            </div>

                            {/* Google Maps URL */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-black text-slate-300">
                                    رابط موقع الفرع (Google Maps)
                                </label>
                                <input
                                    type="url"
                                    value={data.google_maps_url}
                                    onChange={(e) => setData('google_maps_url', e.target.value)}
                                    placeholder="https://maps.google.com/..."
                                    dir="ltr"
                                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:ring-2 focus:ring-indigo-600 text-right placeholder-slate-600"
                                />
                            </div>

                            {/* Image Upload */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-black text-slate-300">
                                    صورة الفرع
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setData('image', e.target.files[0])}
                                    className="w-full text-xs text-slate-400 file:ml-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-indigo-500/20 file:text-indigo-400 hover:file:bg-indigo-500/30 cursor-pointer"
                                />
                            </div>

                            {/* Checkboxes & Sort order */}
                            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-800 items-center">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_open_now}
                                        onChange={(e) => setData('is_open_now', e.target.checked)}
                                        className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-indigo-600"
                                    />
                                    <span>مفتوح الآن 🟢</span>
                                </label>

                                <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-indigo-600"
                                    />
                                    <span>ظاهر بالهبوط</span>
                                </label>

                                <div className="flex items-center gap-2">
                                    <label className="text-xs font-bold text-slate-300 shrink-0">الترتيب:</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={data.sort_order}
                                        onChange={(e) => setData('sort_order', parseInt(e.target.value) || 1)}
                                        className="w-16 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-bold text-center text-white"
                                    />
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 font-bold text-xs hover:bg-slate-800 hover:text-white transition-colors"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs shadow-md transition-all disabled:opacity-70"
                                >
                                    {processing ? 'جاري الحفظ...' : (editingBranch ? 'حفظ التعديلات' : 'إضافة الفرع')}
                                </button>
                            </div>

                        </form>

                    </div>
                </div>
            )}
        </SuperAdminLayout>
    );
}
