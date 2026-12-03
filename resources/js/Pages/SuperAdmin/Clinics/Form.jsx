import React, { useState, useEffect } from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, useForm, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';

export default function Form({ clinic, clinicTypes = [] }) {
    const isEdit = clinic !== null;
    const { flash } = usePage().props;

    // Active Tab State
    const [activeTab, setActiveTab] = useState('general');

    // Media previews
    const [logoPreview, setLogoPreview] = useState(clinic?.logo_path || null);
    const [autoSlug, setAutoSlug] = useState(!isEdit);

    const [isCustomType, setIsCustomType] = useState(false);
    const [customTypeVal, setCustomTypeVal] = useState('');
    const [isGeneratingPrompts, setIsGeneratingPrompts] = useState(false);
    const [generateSuccess, setGenerateSuccess] = useState(false);

    const handleGeneratePrompts = async () => {
        setIsGeneratingPrompts(true);
        setGenerateSuccess(false);
        try {
            const res = await axios.post('/super-admin/clinics/generate-ai-prompts', {
                name: clinicForm.data.name || 'عيادة طبية',
                clinic_types: clinicForm.data.clinic_types || ['beauty'],
                ai_model: clinicForm.data.ai_model || 'gemini-2.5-flash',
            });
            if (res.data && res.data.success) {
                clinicForm.setData(prev => ({
                    ...prev,
                    quick_ai_prompt: res.data.quick_ai_prompt,
                    smart_ai_prompt: res.data.smart_ai_prompt,
                }));
                setGenerateSuccess(true);
                setTimeout(() => setGenerateSuccess(false), 5000);
            }
        } catch (err) {
            console.error('Error generating AI prompts:', err);
        } finally {
            setIsGeneratingPrompts(false);
        }
    };

    const handleClinicTypeChange = (value) => {
        if (value === 'custom_new') {
            setIsCustomType(true);
            clinicForm.setData('clinic_type', '');
        } else {
            setIsCustomType(false);
            clinicForm.setData('clinic_type', value);
        }
    };

    const handleCustomTypeInputChange = (value) => {
        const sanitized = value.toLowerCase().replace(/[^a-z0-9_-]/g, '');
        setCustomTypeVal(sanitized);
        clinicForm.setData('clinic_type', sanitized);
    };

    const initialClinicTypes = clinic?.clinic_types || (clinic?.clinic_type ? clinic.clinic_type.split(',').map(s => s.trim()) : ['beauty']);

    // ==========================================
    // CLINIC FORM (Tabs 1 & 4)
    // ==========================================
    const clinicForm = useForm({
        name: clinic?.name || '',
        slug: clinic?.slug || '',
        logo: null,
        primary_color: clinic?.primary_color || '#3b82f6',
        secondary_color: clinic?.secondary_color || '#1d4ed8',
        phone: clinic?.phone || '',
        email: clinic?.email || '',
        address: clinic?.address || '',
        hero_title: clinic?.hero_title || '',
        hero_subtitle: clinic?.hero_subtitle || '',
        hero_image: null,
        quick_ai_prompt: clinic?.quick_ai_prompt || '',
        smart_ai_prompt: clinic?.smart_ai_prompt || '',
        ai_model: clinic?.ai_model || 'gemini-2.5-flash',
        ai_temperature: clinic?.ai_temperature !== undefined ? clinic.ai_temperature : 0.7,
        terms_conditions_text: clinic?.terms_conditions_text || '',
        clinic_type: clinic?.clinic_type || 'beauty',
        clinic_types: initialClinicTypes,
    });

    const toggleClinicType = (typeKey) => {
        let current = [...(clinicForm.data.clinic_types || [])];
        if (current.includes(typeKey)) {
            if (current.length === 1) return; // Keep at least one type
            current = current.filter(t => t !== typeKey);
        } else {
            current.push(typeKey);
        }
        clinicForm.setData(prev => ({
            ...prev,
            clinic_types: current,
            clinic_type: current.join(',')
        }));
    };

    // Automatically generate slug from name
    useEffect(() => {
        if (autoSlug && !isEdit) {
            const generatedSlug = clinicForm.data.name
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-');
            clinicForm.setData('slug', generatedSlug);
        }
    }, [clinicForm.data.name, autoSlug]);

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            clinicForm.setData('logo', file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const handleClinicSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            clinicForm.transform((data) => ({
                ...data,
                _method: 'PUT',
            }));
            clinicForm.post(`/super-admin/clinics/${clinic.id}`);
        } else {
            clinicForm.post('/super-admin/clinics');
        }
    };

    // ==========================================
    // SERVICES CRUD MODAL STATE & FORM (Tab 2)
    // ==========================================
    const [serviceModalOpen, setServiceModalOpen] = useState(false);
    const [serviceEditId, setServiceEditId] = useState(null);
    const [serviceIconPreview, setServiceIconPreview] = useState(null);

    const serviceForm = useForm({
        title: '',
        description: '',
        icon: null,
        is_active: true,
    });

    const openAddServiceModal = () => {
        serviceForm.reset();
        setServiceEditId(null);
        setServiceIconPreview(null);
        setServiceModalOpen(true);
    };

    const openEditServiceModal = (service) => {
        serviceForm.setData({
            title: service.title,
            description: service.description,
            icon: null,
            is_active: service.is_active,
        });
        setServiceEditId(service.id);
        setServiceIconPreview(service.icon_path);
        setServiceModalOpen(true);
    };

    const handleServiceIconChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            serviceForm.setData('icon', file);
            setServiceIconPreview(URL.createObjectURL(file));
        }
    };

    const handleServiceSubmit = (e) => {
        e.preventDefault();
        if (serviceEditId) {
            // Edit mode
            serviceForm.transform((data) => ({
                ...data,
                _method: 'PUT',
            }));
            serviceForm.post(`/super-admin/clinics/${clinic.id}/services/${serviceEditId}`, {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setServiceModalOpen(false);
                    serviceForm.reset();
                }
            });
        } else {
            // Add mode
            serviceForm.post(`/super-admin/clinics/${clinic.id}/services`, {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setServiceModalOpen(false);
                    serviceForm.reset();
                }
            });
        }
    };

    const handleServiceDelete = (id, title) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف خدمة "${title}" نهائياً؟`)) {
            router.delete(`/super-admin/clinics/${clinic.id}/services/${id}`, {
                preserveScroll: true,
                preserveState: true,
            });
        }
    };

    // ==========================================
    // TEAM MEMBER CRUD MODAL STATE & FORM (Tab 3)
    // ==========================================
    const [teamModalOpen, setTeamModalOpen] = useState(false);
    const [teamEditId, setTeamEditId] = useState(null);
    const [teamImagePreview, setTeamImagePreview] = useState(null);

    const teamForm = useForm({
        name: '',
        specialty: '',
        experience_years: '',
        bio: '',
        image: null,
        is_active: true,
    });

    const openAddTeamModal = () => {
        teamForm.reset();
        setTeamEditId(null);
        setTeamImagePreview(null);
        setTeamModalOpen(true);
    };

    const openEditTeamModal = (member) => {
        teamForm.setData({
            name: member.name,
            specialty: member.specialty,
            experience_years: member.experience_years || '',
            bio: member.bio || '',
            image: null,
            is_active: member.is_active,
        });
        setTeamEditId(member.id);
        setTeamImagePreview(member.image_path || member.photo_path);
        setTeamModalOpen(true);
    };

    const handleTeamImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            teamForm.setData('image', file);
            setTeamImagePreview(URL.createObjectURL(file));
        }
    };

    const handleTeamSubmit = (e) => {
        e.preventDefault();
        if (teamEditId) {
            // Edit
            teamForm.transform((data) => ({
                ...data,
                _method: 'PUT',
            }));
            teamForm.post(`/super-admin/clinics/${clinic.id}/team/${teamEditId}`, {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setTeamModalOpen(false);
                    teamForm.reset();
                }
            });
        } else {
            // Add
            teamForm.post(`/super-admin/clinics/${clinic.id}/team`, {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setTeamModalOpen(false);
                    teamForm.reset();
                }
            });
        }
    };

    const handleTeamDelete = (id, name) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف العضو "${name}" من فريق العمل؟`)) {
            router.delete(`/super-admin/clinics/${clinic.id}/team/${id}`, {
                preserveScroll: true,
                preserveState: true,
            });
        }
    };

    return (
        <SuperAdminLayout>
            <Head title={isEdit ? `إدارة عيادة: ${clinic.name}` : 'إضافة عيادة جديدة'} />

            <div className="space-y-6 max-w-5xl mx-auto" dir="rtl">
                {/* Header */}
                <div className="flex justify-between items-center text-right">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-white">
                            {isEdit ? `لوحة تحكم عيادة: ${clinic.name}` : 'إضافة عيادة جديدة'}
                        </h2>
                        <p className="text-slate-400 text-sm mt-1">تعبئة وإدارة محتويات وهيكل وهوية العيادة الطبية ديناميكياً.</p>
                    </div>
                    <Link 
                        href="/super-admin/clinics"
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-all shadow"
                    >
                        رجوع للجدول
                    </Link>
                </div>

                {/* Flash Messages */}
                {flash?.success && (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2">
                        <span>✅</span> {flash.success}
                    </div>
                )}

                {/* Tabs Navigation */}
                <div className="flex border-b border-slate-800 bg-slate-950 p-1.5 rounded-t-2xl gap-1">
                    <button 
                        onClick={() => setActiveTab('general')}
                        className={`flex-grow md:flex-initial px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all duration-300 ${
                            activeTab === 'general' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        👤 الهوية العامة والتواصل
                    </button>
                    
                    <button 
                        onClick={() => isEdit ? setActiveTab('services') : window.alert('يرجى حفظ وإضافة العيادة أولاً لتتمكن من إضافة الخدمات.')}
                        type="button"
                        className={`flex-grow md:flex-initial px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all duration-300 ${
                            !isEdit ? 'opacity-40 cursor-not-allowed' : ''
                        } ${
                            activeTab === 'services' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        🏥 إدارة الخدمات الطبية
                    </button>

                    <button 
                        onClick={() => isEdit ? setActiveTab('team') : window.alert('يرجى حفظ وإضافة العيادة أولاً لتتمكن من إضافة فريق العمل.')}
                        type="button"
                        className={`flex-grow md:flex-initial px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all duration-300 ${
                            !isEdit ? 'opacity-40 cursor-not-allowed' : ''
                        } ${
                            activeTab === 'team' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        👨‍⚕️ إدارة كادر الأطباء
                    </button>

                    <button 
                        onClick={() => setActiveTab('ai')}
                        className={`flex-grow md:flex-initial px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all duration-300 ${
                            activeTab === 'ai' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        🧠 إعدادات الذكاء الاصطناعي
                    </button>
                </div>

                {/* Tab 1: General Settings & Contact */}
                {activeTab === 'general' && (
                    <form onSubmit={handleClinicSubmit} className="bg-slate-950 rounded-b-2xl border-x border-b border-slate-800 p-6 md:p-8 space-y-8 text-right">
                        <div className="space-y-6">
                            <h3 className="font-bold text-white text-base border-r-4 border-indigo-500 pr-3">البيانات الأساسية</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Name */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-400">اسم العيادة</label>
                                    <input 
                                        type="text"
                                        required
                                        value={clinicForm.data.name}
                                        onChange={(e) => clinicForm.setData('name', e.target.value)}
                                        placeholder="مثال: عيادة ليزر وتجميل"
                                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100"
                                    />
                                    {clinicForm.errors.name && <p className="text-red-500 text-[10px]">{clinicForm.errors.name}</p>}
                                </div>

                                {/* Slug */}
                                <div className="space-y-1">
                                    <div className="flex justify-between items-center">
                                        <label className="block text-xs font-bold text-slate-400">الرابط الفرعي (Slug)</label>
                                        {!isEdit && (
                                            <label className="flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={autoSlug}
                                                    onChange={(e) => setAutoSlug(e.target.checked)}
                                                    className="rounded bg-slate-900 border-slate-800 text-indigo-600 focus:ring-indigo-600 h-3 w-3"
                                                />
                                                توليد تلقائي
                                            </label>
                                        )}
                                    </div>
                                    <input 
                                        type="text"
                                        required
                                        disabled={isEdit}
                                        value={clinicForm.data.slug}
                                        onChange={(e) => {
                                            clinicForm.setData('slug', e.target.value);
                                            setAutoSlug(false);
                                        }}
                                        placeholder="clinic-x"
                                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100 font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                                        dir="ltr"
                                    />
                                    <span className="text-[10px] text-slate-500 block mt-1">رابط العيادة سيكون: /{clinicForm.data.slug || 'slug'}</span>
                                    {clinicForm.errors.slug && <p className="text-red-500 text-[10px]">{clinicForm.errors.slug}</p>}
                                </div>
                            </div>

                            {/* Multi-Select Clinic Types */}
                            <div className="pt-4 border-t border-slate-800/40 space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="block text-xs font-bold text-slate-300">
                                        تخصصات ونوع العيادة <span className="text-indigo-400 font-semibold text-[11px]">(يمكن تحديد أكثر من تخصص للعيادة الواحدة في نفس الوقت 🌟)</span>
                                    </label>
                                    <span className="text-[10px] text-slate-400 font-bold bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                                        تم تحديد {clinicForm.data.clinic_types?.length || 1} تخصص
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {/* Beauty & Dermatology */}
                                    <div 
                                        onClick={() => toggleClinicType('beauty')}
                                        className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 relative overflow-hidden flex flex-col justify-between select-none ${
                                            clinicForm.data.clinic_types?.includes('beauty')
                                                ? 'bg-indigo-950/40 border-indigo-500 shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500'
                                                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 opacity-60 hover:opacity-100'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-2xl">💅</span>
                                            <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-all ${
                                                clinicForm.data.clinic_types?.includes('beauty') ? 'bg-indigo-600 text-white' : 'bg-slate-800 border border-slate-700'
                                            }`}>
                                                {clinicForm.data.clinic_types?.includes('beauty') && <span className="text-xs font-bold">✓</span>}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-xs text-white">جلدية وتجميل (beauty)</h4>
                                            <p className="text-[10px] text-slate-400 mt-1">تجميل، ليزر، فيلر وبوتوكس، مرآة التجميل التفاعلية</p>
                                        </div>
                                    </div>

                                    {/* Dental */}
                                    <div 
                                        onClick={() => toggleClinicType('dental')}
                                        className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 relative overflow-hidden flex flex-col justify-between select-none ${
                                            clinicForm.data.clinic_types?.includes('dental')
                                                ? 'bg-indigo-950/40 border-indigo-500 shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500'
                                                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 opacity-60 hover:opacity-100'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-2xl">🦷</span>
                                            <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-all ${
                                                clinicForm.data.clinic_types?.includes('dental') ? 'bg-indigo-600 text-white' : 'bg-slate-800 border border-slate-700'
                                            }`}>
                                                {clinicForm.data.clinic_types?.includes('dental') && <span className="text-xs font-bold">✓</span>}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-xs text-white">طب أسنان (dental)</h4>
                                            <p className="text-[10px] text-slate-400 mt-1">زراعة، تقويم، كويز الابتسامة واختبار حاسبة الأسنان</p>
                                        </div>
                                    </div>

                                    {/* Woman's Health */}
                                    <div 
                                        onClick={() => toggleClinicType('womans_health')}
                                        className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 relative overflow-hidden flex flex-col justify-between select-none ${
                                            clinicForm.data.clinic_types?.includes('womans_health')
                                                ? 'bg-indigo-950/40 border-indigo-500 shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500'
                                                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 opacity-60 hover:opacity-100'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-2xl">🌸</span>
                                            <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-all ${
                                                clinicForm.data.clinic_types?.includes('womans_health') ? 'bg-indigo-600 text-white' : 'bg-slate-800 border border-slate-700'
                                            }`}>
                                                {clinicForm.data.clinic_types?.includes('womans_health') && <span className="text-xs font-bold">✓</span>}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-xs text-white">صحة المرأة (womans_health)</h4>
                                            <p className="text-[10px] text-slate-400 mt-1">متابعة الحمل، أطفال الأنابيب، حساب مؤشرات الخصوبة</p>
                                        </div>
                                    </div>
                                </div>
                                {clinicForm.errors.clinic_type && <p className="text-red-500 text-[10px]">{clinicForm.errors.clinic_type}</p>}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="font-bold text-white text-base border-r-4 border-indigo-500 pr-3">الهوية البصرية والمظهر</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                                {/* Primary Color */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-400">اللون الأساسي</label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="color" 
                                            value={clinicForm.data.primary_color}
                                            onChange={(e) => clinicForm.setData('primary_color', e.target.value)}
                                            className="h-10 w-12 rounded-xl bg-slate-900 border border-slate-800 p-1 cursor-pointer"
                                        />
                                        <input 
                                            type="text"
                                            required
                                            value={clinicForm.data.primary_color}
                                            onChange={(e) => clinicForm.setData('primary_color', e.target.value)}
                                            placeholder="#3b82f6"
                                            className="flex-grow px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none text-sm text-slate-100 font-mono"
                                            dir="ltr"
                                        />
                                    </div>
                                    {clinicForm.errors.primary_color && <p className="text-red-500 text-[10px]">{clinicForm.errors.primary_color}</p>}
                                </div>

                                {/* Secondary Color */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-400">اللون الثانوي</label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="color" 
                                            value={clinicForm.data.secondary_color}
                                            onChange={(e) => clinicForm.setData('secondary_color', e.target.value)}
                                            className="h-10 w-12 rounded-xl bg-slate-900 border border-slate-800 p-1 cursor-pointer"
                                        />
                                        <input 
                                            type="text"
                                            required
                                            value={clinicForm.data.secondary_color}
                                            onChange={(e) => clinicForm.setData('secondary_color', e.target.value)}
                                            placeholder="#1d4ed8"
                                            className="flex-grow px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none text-sm text-slate-100 font-mono"
                                            dir="ltr"
                                        />
                                    </div>
                                    {clinicForm.errors.secondary_color && <p className="text-red-500 text-[10px]">{clinicForm.errors.secondary_color}</p>}
                                </div>

                                {/* Logo Upload */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-400">شعار العيادة</label>
                                    <div className="flex items-center gap-3">
                                        <input 
                                            type="file"
                                            accept="image/*"
                                            onChange={handleLogoChange}
                                            className="hidden"
                                            id="logo-upload-input"
                                        />
                                        <label 
                                            htmlFor="logo-upload-input"
                                            className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-xl text-xs font-bold cursor-pointer transition-all"
                                        >
                                            اختر الصورة
                                        </label>
                                        {logoPreview && (
                                            <div className="relative h-10 w-10 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden shrink-0">
                                                <img src={logoPreview} alt="Preview" className="h-full w-full object-cover" />
                                            </div>
                                        )}
                                    </div>
                                    {clinicForm.errors.logo && <p className="text-red-500 text-[10px]">{clinicForm.errors.logo}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="font-bold text-white text-base border-r-4 border-indigo-500 pr-3">معلومات التواصل والشروط</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Phone */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-400">رقم الهاتف</label>
                                    <input 
                                        type="text"
                                        value={clinicForm.data.phone}
                                        onChange={(e) => clinicForm.setData('phone', e.target.value)}
                                        placeholder="0500000000"
                                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100 text-left"
                                        dir="ltr"
                                    />
                                    {clinicForm.errors.phone && <p className="text-red-500 text-[10px]">{clinicForm.errors.phone}</p>}
                                </div>

                                {/* Email */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-400">البريد الإلكتروني</label>
                                    <input 
                                        type="email"
                                        value={clinicForm.data.email}
                                        onChange={(e) => clinicForm.setData('email', e.target.value)}
                                        placeholder="info@clinic.com"
                                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100 text-left"
                                        dir="ltr"
                                    />
                                    {clinicForm.errors.email && <p className="text-red-500 text-[10px]">{clinicForm.errors.email}</p>}
                                </div>

                                {/* Address (Multi-Address Builder) */}
                                <div className="space-y-3 col-span-1 md:col-span-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                                    <div className="flex justify-between items-center">
                                        <label className="block text-xs font-black text-slate-300 flex items-center gap-1.5">
                                            <span>📍 العناوين الجغرافية للعيادة</span>
                                            <span className="text-[10px] text-slate-500 font-normal">(يمكنك إضافة أكثر من عنوان)</span>
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const current = (clinicForm.data.address || '').split('\n');
                                                clinicForm.setData('address', [...current, ''].join('\n'));
                                            }}
                                            className="px-3 py-1 bg-indigo-600/20 hover:bg-indigo-600/35 text-indigo-300 border border-indigo-500/40 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                                        >
                                            <span>+ إضافة عنوان آخر</span>
                                        </button>
                                    </div>

                                    {(() => {
                                        const raw = clinicForm.data.address || '';
                                        const list = raw.split('\n');
                                        if (list.length === 0) list.push('');

                                        return (
                                            <div className="space-y-2 pt-1">
                                                {list.map((addrItem, idx) => (
                                                    <div key={idx} className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-slate-500 w-6 text-center">{idx + 1}.</span>
                                                        <input
                                                            type="text"
                                                            value={addrItem}
                                                            onChange={(e) => {
                                                                const newList = [...list];
                                                                newList[idx] = e.target.value;
                                                                clinicForm.setData('address', newList.join('\n'));
                                                            }}
                                                            placeholder={idx === 0 ? "العنوان الرئيسي (مثال: الرياض، طريق التحلية)" : `العنوان ${idx + 1} (مثال: جدة، طريق الملك فهد)`}
                                                            className="flex-grow px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm text-slate-100 font-medium"
                                                        />
                                                        {list.length > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const newList = list.filter((_, i) => i !== idx);
                                                                    clinicForm.setData('address', newList.join('\n'));
                                                                }}
                                                                className="w-9 h-9 rounded-xl bg-red-950/40 border border-red-800/40 text-red-400 hover:bg-red-900/60 font-bold flex items-center justify-center transition-colors shrink-0"
                                                            >
                                                                ✕
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    })()}

                                    {clinicForm.errors.address && <p className="text-red-500 text-[10px]">{clinicForm.errors.address}</p>}
                                </div>

                                {/* Hero Section Customization Card */}
                                <div className="space-y-4 col-span-1 md:col-span-2 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
                                    <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
                                        <span className="text-lg">🖼️</span>
                                        <div>
                                            <h4 className="font-black text-slate-200 text-sm">تخصيص الواجهة الرئيسية (Hero Section)</h4>
                                            <p className="text-[10px] text-slate-500 font-semibold">تعديل العنوان الرئيسي والوصف والصورة البارزة في أعلى صفحة الهبوط.</p>
                                        </div>
                                    </div>

                                    {/* Hero Title */}
                                    <div className="space-y-1">
                                        <label className="block text-xs font-bold text-slate-400">عنوان الواجهة الرئيسي (Hero Title)</label>
                                        <input 
                                            type="text"
                                            value={clinicForm.data.hero_title}
                                            onChange={(e) => clinicForm.setData('hero_title', e.target.value)}
                                            placeholder="مثال: رعاية متكاملة بمفهوم عصري متميز"
                                            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm text-slate-100 font-medium"
                                        />
                                        {clinicForm.errors.hero_title && <p className="text-red-500 text-[10px]">{clinicForm.errors.hero_title}</p>}
                                    </div>

                                    {/* Hero Subtitle */}
                                    <div className="space-y-1">
                                        <label className="block text-xs font-bold text-slate-400">الوصف الترحيبي الفرعي (Hero Subtitle)</label>
                                        <textarea 
                                            rows="3"
                                            value={clinicForm.data.hero_subtitle}
                                            onChange={(e) => clinicForm.setData('hero_subtitle', e.target.value)}
                                            placeholder="اكتب وصفًا تعريفياً ترحيبياً يظهر أسفل العنوان الرئيسي..."
                                            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm text-slate-100 font-medium"
                                        />
                                        {clinicForm.errors.hero_subtitle && <p className="text-red-500 text-[10px]">{clinicForm.errors.hero_subtitle}</p>}
                                    </div>

                                    {/* Hero Showcase Image */}
                                    <div className="space-y-2">
                                        <label className="block text-xs font-bold text-slate-400">صورة الواجهة الرئيسية (Hero Image)</label>
                                        
                                        {clinic?.hero_image_path && (
                                            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
                                                <img src={clinic.hero_image_path} alt="Current Hero" className="w-20 h-14 object-cover rounded-lg border border-slate-700" />
                                                <div>
                                                    <span className="text-xs font-bold text-slate-300 block">الصورة الحالية للواجهة</span>
                                                    <span className="text-[10px] text-slate-500">اختر ملف جديد أدناه لاستبدال هذه الصورة.</span>
                                                </div>
                                            </div>
                                        )}

                                        <input 
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => clinicForm.setData('hero_image', e.target.files[0])}
                                            className="w-full text-xs text-slate-400 file:ml-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-indigo-600/20 file:text-indigo-400 hover:file:bg-indigo-600/35 cursor-pointer"
                                        />
                                        {clinicForm.errors.hero_image && <p className="text-red-500 text-[10px]">{clinicForm.errors.hero_image}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Terms */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-400">نص التعهد الطبي والشروط</label>
                                <textarea 
                                    rows="4"
                                    value={clinicForm.data.terms_conditions_text}
                                    onChange={(e) => clinicForm.setData('terms_conditions_text', e.target.value)}
                                    placeholder="اكتب التعهد أو الشروط التي يجب على المريض الموافقة عليها..."
                                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100"
                                />
                                {clinicForm.errors.terms_conditions_text && <p className="text-red-500 text-[10px]">{clinicForm.errors.terms_conditions_text}</p>}
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="pt-6 border-t border-slate-800 flex justify-end gap-3">
                            <button
                                type="submit"
                                disabled={clinicForm.processing}
                                className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all shadow-lg hover:scale-105 disabled:opacity-50"
                            >
                                {clinicForm.processing ? 'جاري الحفظ...' : 'حفظ التغييرات الأساسية'}
                            </button>
                        </div>
                    </form>
                )}

                {/* Tab 2: Services CRUD Manager */}
                {activeTab === 'services' && isEdit && (
                    <div className="bg-slate-950 rounded-b-2xl border-x border-b border-slate-800 p-6 md:p-8 space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-white text-base border-r-4 border-indigo-500 pr-3">الخدمات الطبية المتاحة</h3>
                            <button 
                                onClick={openAddServiceModal}
                                type="button"
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow"
                            >
                                ➕ إضافة خدمة جديدة
                            </button>
                        </div>

                        {/* Services Table */}
                        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                            <table className="w-full text-right border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 bg-slate-900/40 text-xs text-slate-400 font-bold">
                                        <th className="px-5 py-3">أيقونة/صورة</th>
                                        <th className="px-5 py-3">عنوان الخدمة</th>
                                        <th className="px-5 py-3">الوصف</th>
                                        <th className="px-5 py-3">الحالة</th>
                                        <th className="px-5 py-3 text-center">العمليات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800 text-xs text-slate-300">
                                    {(clinic.services || []).length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="px-5 py-8 text-center text-slate-500">
                                                لا توجد خدمات مضافة لهذه العيادة بعد.
                                            </td>
                                        </tr>
                                    ) : (
                                        clinic.services.map((service) => (
                                            <tr key={service.id} className="hover:bg-slate-900/20">
                                                <td className="px-5 py-3">
                                                    {service.icon_path ? (
                                                        <img src={service.icon_path} className="h-10 w-10 rounded-xl object-cover bg-slate-900 border border-slate-800 shadow-sm" alt={service.title} />
                                                    ) : (
                                                        <div className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-lg">🩺</div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 font-bold text-white">{service.title}</td>
                                                <td className="px-5 py-3 text-slate-400 max-w-xs truncate">{service.description}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                        service.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-405'
                                                    }`}>
                                                        {service.is_active ? 'نشطة' : 'معطلة'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-center">
                                                    <div className="flex justify-center gap-2">
                                                        <button 
                                                            onClick={() => openEditServiceModal(service)}
                                                            type="button"
                                                            className="px-2.5 py-1 bg-slate-800 hover:bg-indigo-650 hover:text-white rounded transition text-[10px] font-bold"
                                                        >
                                                            تعديل
                                                        </button>
                                                        <button 
                                                            onClick={() => handleServiceDelete(service.id, service.title)}
                                                            type="button"
                                                            className="px-2.5 py-1 bg-slate-800 hover:bg-red-950/60 hover:text-red-300 rounded transition text-[10px] font-bold"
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
                )}

                {/* Tab 3: Team CRUD Manager */}
                {activeTab === 'team' && isEdit && (
                    <div className="bg-slate-950 rounded-b-2xl border-x border-b border-slate-800 p-6 md:p-8 space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-white text-base border-r-4 border-indigo-500 pr-3">كادر الأطباء والفريق</h3>
                            <button 
                                onClick={openAddTeamModal}
                                type="button"
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow"
                            >
                                ➕ إضافة عضو جديد
                            </button>
                        </div>

                        {/* Team Table */}
                        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                            <table className="w-full text-right border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 bg-slate-900/40 text-xs text-slate-400 font-bold">
                                        <th className="px-5 py-3">الصورة</th>
                                        <th className="px-5 py-3">الاسم</th>
                                        <th className="px-5 py-3">التخصص</th>
                                        <th className="px-5 py-3">نبذة</th>
                                        <th className="px-5 py-3">الحالة</th>
                                        <th className="px-5 py-3 text-center">العمليات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800 text-xs text-slate-300">
                                    {(clinic.team_members || []).length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="px-5 py-8 text-center text-slate-500">
                                                لا يوجد أطباء مضافين حالياً لهذه العيادة.
                                            </td>
                                        </tr>
                                    ) : (
                                        clinic.team_members.map((member) => (
                                            <tr key={member.id} className="hover:bg-slate-900/20">
                                                <td className="px-5 py-3">
                                                    {member.image_path ? (
                                                        <img src={member.image_path.startsWith('/') ? member.image_path : '/' + member.image_path} className="h-10 w-10 rounded-full object-cover bg-slate-900 border border-slate-800 shadow-sm" alt={member.name} />
                                                    ) : (
                                                        <div className="h-10 w-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-base">👨‍⚕️</div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 font-bold text-white">{member.name}</td>
                                                <td className="px-5 py-3 text-slate-300 font-medium">
                                                    <div>{member.specialty}</div>
                                                    {member.experience_years && (
                                                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                                            خبرة {member.experience_years} سنة 🌟
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 text-slate-400 max-w-xs truncate">{member.bio || '-'}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                        member.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-405'
                                                    }`}>
                                                        {member.is_active ? 'نشط' : 'معطل'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-center">
                                                    <div className="flex justify-center gap-2">
                                                        <button 
                                                            onClick={() => openEditTeamModal(member)}
                                                            type="button"
                                                            className="px-2.5 py-1 bg-slate-800 hover:bg-indigo-650 hover:text-white rounded transition text-[10px] font-bold"
                                                        >
                                                            تعديل
                                                        </button>
                                                        <button 
                                                            onClick={() => handleTeamDelete(member.id, member.name)}
                                                            type="button"
                                                            className="px-2.5 py-1 bg-slate-800 hover:bg-red-950/60 hover:text-red-300 rounded transition text-[10px] font-bold"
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
                )}

                {/* Tab 4: AI Settings */}
                {activeTab === 'ai' && (
                    <form onSubmit={handleClinicSubmit} className="bg-slate-950 rounded-b-2xl border-x border-b border-slate-800 p-6 md:p-8 space-y-8 text-right">
                        <div className="space-y-6">
                            <h3 className="font-bold text-white text-base border-r-4 border-indigo-500 pr-3">إعدادات محرك الشات بوت والذكاء الاصطناعي</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* AI Model Selector */}
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-400">نموذج الذكاء الاصطناعي المفضّل (Model)</label>
                                    <select 
                                        value={clinicForm.data.ai_model}
                                        onChange={(e) => clinicForm.setData('ai_model', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100"
                                    >
                                        <option value="gemini-2.5-flash">Gemini 2.5 Flash (سريع واقتصادي وذكي - الافتراضي)</option>
                                        <option value="gemini-1.5-flash">Gemini 1.5 Flash (أداء متزن وسريع)</option>
                                        <option value="gemini-2.0-flash">Gemini 2.0 Flash (الجيل المطور - عالي السرعة)</option>
                                        <option value="gemini-1.5-pro">Gemini 1.5 Pro (استدلال طبي سريري متقدم)</option>
                                    </select>
                                    {clinicForm.errors.ai_model && <p className="text-red-500 text-[10px]">{clinicForm.errors.ai_model}</p>}
                                </div>

                                {/* Temperature Slider */}
                                <div className="space-y-1">
                                    <div className="flex justify-between items-center">
                                        <label className="block text-xs font-bold text-slate-400">مستوى الإبداع والحرية الطبية (Temperature)</label>
                                        <span className="bg-indigo-600/20 text-indigo-400 text-xs font-mono font-bold px-2 py-0.5 rounded">
                                            {clinicForm.data.ai_temperature}
                                        </span>
                                    </div>
                                    <input 
                                        type="range"
                                        min="0"
                                        max="1.5"
                                        step="0.1"
                                        value={clinicForm.data.ai_temperature}
                                        onChange={(e) => clinicForm.setData('ai_temperature', parseFloat(e.target.value))}
                                        className="w-full h-2 bg-slate-900 border border-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    />
                                    <span className="text-[9px] text-slate-500 block">
                                        مستويات منخفضة (0-0.4) تعني إجابات ثابتة ودقيقة طبياً. مستويات مرتفعة (0.8+) تعني إجابات تفاعلية ومرنة أكثر.
                                    </span>
                                    {clinicForm.errors.ai_temperature && <p className="text-red-500 text-[10px]">{clinicForm.errors.ai_temperature}</p>}
                                </div>
                            </div>

                            {/* AI Prompts Auto Generator Header Box */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-gradient-to-r from-indigo-950/60 to-purple-950/40 border border-indigo-500/30 rounded-2xl shadow-xl">
                                <div>
                                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                        <span>✨</span> مولّد التعليمات الطبية التلقائي بالذكاء الاصطناعي
                                    </h4>
                                    <p className="text-[11px] text-slate-400 mt-1">
                                        يحلل تخصصات العيادة واسمها ويقوم بصياغة تعليمات استشارة طبية وسريرية احترافية فائقة الدقة بضغطة زر.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleGeneratePrompts}
                                    disabled={isGeneratingPrompts}
                                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap cursor-pointer active:scale-95"
                                >
                                    {isGeneratingPrompts ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>جاري التوليد بالذكاء الاصطناعي... 🪄</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>✨</span>
                                            <span>توليد التعليمات التلقائية بالذكاء الاصطناعي</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {generateSuccess && (
                                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-300">
                                    <span>✅</span>
                                    <span>تم توليد وتحديث تعليمات الاستشارة الطبية السريعة والمفصلة بنجاح! يمكنك مراجعتها وحفظ التعديلات.</span>
                                </div>
                            )}

                            {/* Quick Prompt */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-400">تعليمات الاستشارة السريعة (Quick Prompt)</label>
                                <textarea 
                                    rows="4"
                                    value={clinicForm.data.quick_ai_prompt}
                                    onChange={(e) => clinicForm.setData('quick_ai_prompt', e.target.value)}
                                    placeholder="اكتب التوجيه الطبي المختصر والحدود القصوى للرد السريع..."
                                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100"
                                />
                                {clinicForm.errors.quick_ai_prompt && <p className="text-red-500 text-[10px]">{clinicForm.errors.quick_ai_prompt}</p>}
                            </div>

                            {/* Smart Prompt */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-400">تعليمات الاستشارة الطبية الذكية المفصلة (Smart Prompt)</label>
                                <textarea 
                                    rows="6"
                                    value={clinicForm.data.smart_ai_prompt}
                                    onChange={(e) => clinicForm.setData('smart_ai_prompt', e.target.value)}
                                    placeholder="اكتب الدليل الطبي الإرشادي المفصل للمحاورة والأسئلة التشخيصية..."
                                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm text-slate-100"
                                />
                                {clinicForm.errors.smart_ai_prompt && <p className="text-red-500 text-[10px]">{clinicForm.errors.smart_ai_prompt}</p>}
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="pt-6 border-t border-slate-800 flex justify-end gap-3">
                            <button
                                type="submit"
                                disabled={clinicForm.processing}
                                className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all shadow-lg hover:scale-105 disabled:opacity-50"
                            >
                                {clinicForm.processing ? 'جاري الحفظ...' : 'حفظ إعدادات الذكاء الاصطناعي'}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* ==========================================
                SERVICES MODAL (إضافة/تعديل خدمة)
            ========================================== */}
            {serviceModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative text-right">
                        
                        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                            <h4 className="font-bold text-white text-sm">
                                {serviceEditId ? 'تعديل الخدمة الطبية' : 'إضافة خدمة جديدة للعيادة'}
                            </h4>
                            <button 
                                onClick={() => setServiceModalOpen(false)}
                                type="button"
                                className="text-slate-400 hover:text-white font-bold text-xs"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleServiceSubmit} className="p-6 space-y-4">
                            {/* Title */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-400">عنوان الخدمة</label>
                                <input 
                                    type="text"
                                    required
                                    value={serviceForm.data.title}
                                    onChange={(e) => serviceForm.setData('title', e.target.value)}
                                    placeholder="مثال: تنظيف وتبييض الأسنان"
                                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none text-xs text-slate-100"
                                />
                                {serviceForm.errors.title && <p className="text-red-500 text-[10px]">{serviceForm.errors.title}</p>}
                            </div>

                            {/* Description */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-400">وصف الخدمة</label>
                                <textarea 
                                    rows="4"
                                    required
                                    value={serviceForm.data.description}
                                    onChange={(e) => serviceForm.setData('description', e.target.value)}
                                    placeholder="اشرح تفاصيل ومزايا هذه الخدمة للمرضى..."
                                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none text-xs text-slate-100"
                                />
                                {serviceForm.errors.description && <p className="text-red-500 text-[10px]">{serviceForm.errors.description}</p>}
                            </div>

                            {/* Icon / Image Upload */}
                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-400">صورة / أيقونة الخدمة الطبية 🖼️</label>
                                
                                {serviceIconPreview && (
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <img src={serviceIconPreview} alt="Service Preview" className="w-16 h-12 object-cover rounded-lg border border-slate-700" />
                                        <div>
                                            <span className="text-xs font-bold text-slate-300 block">الصورة الحالية للخدمة</span>
                                            <span className="text-[10px] text-slate-500">اختر ملف صورة جديد أدناه لاستبدالها.</span>
                                        </div>
                                    </div>
                                )}

                                <input 
                                    type="file"
                                    accept="image/*"
                                    onChange={handleServiceIconChange}
                                    className="w-full text-xs text-slate-400 file:ml-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-indigo-600/20 file:text-indigo-400 hover:file:bg-indigo-600/35 cursor-pointer bg-slate-950 border border-slate-800 rounded-xl p-1.5"
                                />
                                {serviceForm.errors.icon && <p className="text-red-500 text-[10px]">{serviceForm.errors.icon}</p>}
                            </div>

                            {/* Active State Toggle */}
                            <div className="flex items-center gap-2 pt-2">
                                <input 
                                    type="checkbox" 
                                    checked={serviceForm.data.is_active}
                                    onChange={(e) => serviceForm.setData('is_active', e.target.checked)}
                                    className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-600 h-4 w-4"
                                    id="service-active-check"
                                />
                                <label htmlFor="service-active-check" className="text-xs font-bold text-slate-350 cursor-pointer">
                                    تفعيل ظهور الخدمة على موقع العيادة فوراً
                                </label>
                                {serviceForm.errors.is_active && <p className="text-red-500 text-[10px]">{serviceForm.errors.is_active}</p>}
                            </div>

                            {/* Submit */}
                            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setServiceModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={serviceForm.processing}
                                    className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all disabled:opacity-50"
                                >
                                    {serviceForm.processing ? 'جاري الحفظ...' : 'حفظ الخدمة'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ==========================================
                TEAM MEMBER MODAL (إضافة/تعديل كادر)
            ========================================== */}
            {teamModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative text-right">
                        
                        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                            <h4 className="font-bold text-white text-sm">
                                {teamEditId ? 'تعديل الطبيب المعالج' : 'إضافة عضو جديد لكادر العيادة'}
                            </h4>
                            <button 
                                onClick={() => setTeamModalOpen(false)}
                                type="button"
                                className="text-slate-400 hover:text-white font-bold text-xs"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleTeamSubmit} className="p-6 space-y-4">
                            {/* Name */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-300">اسم الطبيب ثلاثياً</label>
                                <input 
                                    type="text"
                                    required
                                    value={teamForm.data.name}
                                    onChange={(e) => teamForm.setData('name', e.target.value)}
                                    placeholder="مثال: د. ياسر أحمد الحربي"
                                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-xs font-semibold text-white placeholder-slate-500"
                                />
                                {teamForm.errors.name && <p className="text-red-500 text-[10px]">{teamForm.errors.name}</p>}
                            </div>

                            {/* Specialty */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-300">التخصص الطبي واللقب</label>
                                <input 
                                    type="text"
                                    required
                                    value={teamForm.data.specialty}
                                    onChange={(e) => teamForm.setData('specialty', e.target.value)}
                                    placeholder="مثال: استشاري زراعة وتجميل الأسنان"
                                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-xs font-semibold text-white placeholder-slate-500"
                                />
                                {teamForm.errors.specialty && <p className="text-red-500 text-[10px]">{teamForm.errors.specialty}</p>}
                            </div>

                            {/* Experience Years */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-300">عدد سنوات الخبرة (إختياري)</label>
                                <input 
                                    type="number"
                                    min="0"
                                    max="80"
                                    value={teamForm.data.experience_years}
                                    onChange={(e) => teamForm.setData('experience_years', e.target.value)}
                                    placeholder="مثال: 15"
                                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-xs font-semibold text-white placeholder-slate-500"
                                />
                                {teamForm.errors.experience_years && <p className="text-red-500 text-[10px]">{teamForm.errors.experience_years}</p>}
                            </div>

                            {/* Bio */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-300">السيرة الذاتية الطبية القصيرة (Bio)</label>
                                <textarea 
                                    rows="4"
                                    value={teamForm.data.bio}
                                    onChange={(e) => teamForm.setData('bio', e.target.value)}
                                    placeholder="اكتب مؤهلات الطبيب، درجاته العلمية، وخبراته للعملاء..."
                                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-xs font-semibold text-white placeholder-slate-500"
                                />
                                {teamForm.errors.bio && <p className="text-red-500 text-[10px]">{teamForm.errors.bio}</p>}
                            </div>

                            {/* Photo Upload */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-300">الصورة الشخصية للطبيب</label>
                                <div className="flex items-center gap-3">
                                    <input 
                                        type="file"
                                        accept="image/*"
                                        onChange={handleTeamImageChange}
                                        className="hidden"
                                        id="team-image-input"
                                    />
                                    <label 
                                        htmlFor="team-image-input"
                                        className="px-3.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                                    >
                                        اختر الملف
                                    </label>
                                    {teamImagePreview && (
                                        <div className="relative h-10 w-10 bg-slate-950 border border-slate-800 rounded-full overflow-hidden shrink-0">
                                            <img src={teamImagePreview} alt="Preview" className="h-full w-full object-cover" />
                                        </div>
                                    )}
                                </div>
                                {teamForm.errors.image && <p className="text-red-500 text-[10px]">{teamForm.errors.image}</p>}
                            </div>

                            {/* Active State Toggle */}
                            <div className="flex items-center gap-2 pt-2">
                                <input 
                                    type="checkbox" 
                                    checked={teamForm.data.is_active}
                                    onChange={(e) => teamForm.setData('is_active', e.target.checked)}
                                    className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-600 h-4 w-4"
                                    id="team-active-check"
                                />
                                <label htmlFor="team-active-check" className="text-xs font-bold text-slate-300 cursor-pointer">
                                    تفعيل ظهور الطبيب في صفحة فريق العمل فوراً
                                </label>
                                {teamForm.errors.is_active && <p className="text-red-500 text-[10px]">{teamForm.errors.is_active}</p>}
                            </div>

                            {/* Submit */}
                            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setTeamModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={teamForm.processing}
                                    className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all disabled:opacity-50"
                                >
                                    {teamForm.processing ? 'جاري الحفظ...' : 'حفظ الكادر'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SuperAdminLayout>
    );
}
