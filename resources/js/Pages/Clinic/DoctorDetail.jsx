import React, { useState } from 'react';
import ClinicLayout from '@/Layouts/ClinicLayout';
import { Head, usePage, Link } from '@inertiajs/react';
import axios from 'axios';
import DoctorAIChatDrawer from '@/Components/DoctorAI/DoctorAIChatDrawer';

// High-quality doctor fallback image helper
const getDoctorImage = (name = '') => {
    const maleDoctors = [
        'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80'
    ];
    const femaleDoctors = [
        'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1622960210965-7e990013d5cc?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&w=600&q=80'
    ];

    if (name.includes('دكتورة') || name.includes('نادية') || name.includes('صفية') || name.includes('سارة') || name.includes('نورة') || name.includes('منى') || name.includes('فاطمة')) {
        return femaleDoctors[Math.abs(name.length) % femaleDoctors.length];
    }
    return maleDoctors[Math.abs(name.length) % maleDoctors.length];
};

export default function DoctorDetail({ doctor, scheduleDays = [] }) {
    const { clinic } = usePage().props;
    const clinicName = clinic?.name || 'العيادة';
    const primaryColor = clinic?.primary_color || '#6c4d9c';
    const secondaryColor = clinic?.secondary_color || '#dca72a';

    const hexToRgba = (hex, alpha) => {
        if (!hex) return `rgba(108,77,156,${alpha})`;
        const c = hex.replace('#', '');
        const r = parseInt(c.substring(0, 2), 16) || 108;
        const g = parseInt(c.substring(2, 4), 16) || 77;
        const b = parseInt(c.substring(4, 6), 16) || 156;
        return `rgba(${r},${g},${b},${alpha})`;
    };

    // Selected Date & Time slot state
    const [selectedDayIdx, setSelectedDayIdx] = useState(0);
    const selectedDay = scheduleDays[selectedDayIdx] || scheduleDays[0];
    const [selectedSlot, setSelectedSlot] = useState(null);

    // Consultation Type & Booking Form state
    const [consultationType, setConsultationType] = useState('clinic_visit'); // 'clinic_visit' | 'video_consult'
    const [patientName, setPatientName] = useState('');
    const [patientPhone, setPatientPhone] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Booking Confirmation Ticket state
    const [bookingResult, setBookingResult] = useState(null);
    const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);

    const rawPath = doctor.photo_path || doctor.image_path;
    const docPhoto = rawPath 
        ? (rawPath.startsWith('http') || rawPath.startsWith('/') ? rawPath : `/${rawPath}`)
        : getDoctorImage(doctor.name);

    const handleBookSubmit = (e) => {
        e.preventDefault();
        if (!selectedSlot) {
            alert('يرجى اختيار الوقت المناسب من جدول المواعيد أعلاه أولاً.');
            return;
        }
        if (!patientName || !patientPhone) {
            alert('يرجى تعبئة الاسم ورقم الجوال للتواصل.');
            return;
        }

        setIsSubmitting(true);

        const slug = clinic?.slug || 'default';
        axios.post(`/${slug}/doctors/${doctor.id}/book`, {
            patient_name: patientName,
            patient_phone: patientPhone,
            date: selectedDay.date_str,
            time_slot: selectedSlot.time,
            consultation_type: consultationType,
            notes: notes,
        })
        .then(res => {
            setIsSubmitting(false);
            if (res.data?.success) {
                setBookingResult(res.data);
            }
        })
        .catch(err => {
            setIsSubmitting(false);
            console.error('Booking error:', err);
            alert('حدث خطأ في تقديم طلب الحجز، يرجى المحاولة مرة أخرى.');
        });
    };

    return (
        <ClinicLayout>
            <Head title={`${doctor.name} - حجز موعد وموعد الاستشارة`} />

            <div className="w-full relative min-h-screen bg-slate-50 font-sans pb-24 dir-rtl">
                
                {/* ══════════════════════════════════════
                    1. DOCTOR HERO PROFILE HEADER
                ══════════════════════════════════════ */}
                <section className="relative py-12 md:py-16 overflow-hidden border-b border-slate-200/60" style={{
                    background: `linear-gradient(135deg, ${hexToRgba(primaryColor, '0.12')} 0%, #ffffff 50%, ${hexToRgba(secondaryColor, '0.08')} 100%)`
                }}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            
                            {/* Doctor Avatar Card (Right Side in RTL) */}
                            <div className="lg:col-span-4 flex flex-col items-center text-center">
                                <div className="relative w-44 h-44 md:w-52 md:h-52 rounded-full p-2 border-4 bg-white shadow-2xl transition-transform duration-300 hover:scale-105"
                                     style={{ borderColor: hexToRgba(secondaryColor, '0.40') }}>
                                    <img 
                                        src={docPhoto} 
                                        alt={doctor.name} 
                                        className="w-full h-full object-cover rounded-full"
                                    />
                                    <span className="absolute bottom-2 right-4 px-3.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-black shadow-md flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                                        متاح اليوم 🟢
                                    </span>
                                </div>
                            </div>

                            {/* Doctor Profile Info (Left Side in RTL) */}
                            <div className="lg:col-span-8 space-y-4 text-right">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="px-4 py-1.5 rounded-full text-xs font-black border shadow-xs"
                                          style={{
                                              backgroundColor: hexToRgba(primaryColor, '0.08'),
                                              borderColor: hexToRgba(primaryColor, '0.20'),
                                              color: primaryColor
                                          }}>
                                        {doctor.specialty || 'استشاري متميز'}
                                    </span>
                                    <span className="px-3.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-black">
                                        ★ ٤.٩ (أكثر من ٧٥٠ تقييم)
                                    </span>
                                    <span className="px-3.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-black">
                                        🏆 +١٢ سنة خبرة
                                    </span>
                                </div>

                                <h1 className="text-3xl md:text-5xl font-black text-slate-900 leading-relaxed md:leading-[1.65]">
                                    {doctor.name}
                                </h1>

                                <p className="text-slate-500 text-sm md:text-base font-bold">
                                    {doctor.title || 'استشاري وزميل الكلية الملكية للأطباء والجراحين'}
                                </p>

                                <p className="text-slate-600 text-xs md:text-sm leading-relaxed max-w-3xl font-medium">
                                    {doctor.bio || 'يمتلك الطبيب سجلّاً حافلاً بالخبرات السريرية والأكاديمية العالمية في تقديم الحلول العلاجية المبتكرة وتخصيص أفضل الخطط الطبية التي تناسب احتياجات كل مريض.'}
                                </p>

                                {/* Doctor Feature Pills */}
                                <div className="flex flex-wrap gap-2 pt-2">
                                    <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-700">
                                        ✓ تشخيص دقيق بالتقنيات الحديثة
                                    </span>
                                    <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-700">
                                        ✓ زمالة كبار المستشفيات العالمية
                                    </span>
                                    <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-700">
                                        ✓ متابعة شخصية بعد الزيارة
                                    </span>
                                </div>

                                {/* AI Consult Button */}
                                <div className="pt-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsAiDrawerOpen(true)}
                                        className="px-6 py-3 rounded-2xl text-white font-black text-xs md:text-sm hover:scale-105 transition-all shadow-md flex items-center gap-2"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        <span>استشر المساعد الطبي الذكي الخاص بـ {doctor.name}</span>
                                        <span className="text-base animate-pulse">🤖</span>
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    2. INTERACTIVE TIMETABLE & SCHEDULE PICKER
                ══════════════════════════════════════ */}
                <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 md:p-10 space-y-8">
                        
                        {/* Section Header */}
                        <div className="text-right space-y-1.5 border-r-4 pr-4" style={{ borderColor: primaryColor }}>
                            <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                                جدول المواعيد المتاحة والمحجوزة 📅
                            </h2>
                            <p className="text-slate-500 text-xs md:text-sm font-medium">
                                اختر اليوم ثم حدد الفترة الزمنية المتاحة المناسبة لك للحجز فوراً بالعيادة.
                            </p>
                        </div>

                        {/* Days Horizontal Picker Tabs */}
                        <div className="space-y-3">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider text-right">
                                اختر يوم الزيارة:
                            </h3>
                            
                            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                                {scheduleDays.map((day, idx) => {
                                    const isSelected = selectedDayIdx === idx;
                                    return (
                                        <button
                                            key={day.date_str}
                                            type="button"
                                            onClick={() => {
                                                setSelectedDayIdx(idx);
                                                setSelectedSlot(null); // Reset chosen slot on day change
                                            }}
                                            className="p-3.5 rounded-2xl border text-center transition-all duration-300 flex flex-col justify-between items-center gap-1.5 relative overflow-hidden group"
                                            style={isSelected ? {
                                                backgroundColor: primaryColor,
                                                borderColor: primaryColor,
                                                color: '#ffffff',
                                                boxShadow: `0 8px 24px ${hexToRgba(primaryColor, '0.35')}`,
                                                transform: 'translateY(-2px)'
                                            } : {
                                                backgroundColor: day.is_friday ? '#f8fafc' : '#ffffff',
                                                borderColor: '#e2e8f0',
                                                color: '#334155'
                                            }}
                                        >
                                            {day.is_today && (
                                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${isSelected ? 'bg-white text-purple-900' : 'bg-purple-100 text-purple-800'}`}>
                                                    اليوم
                                                </span>
                                            )}

                                            <div>
                                                <p className="font-black text-sm">{day.day_name}</p>
                                                <p className={`text-xs font-bold ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>{day.date_formatted}</p>
                                            </div>

                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                                isSelected 
                                                    ? 'bg-white/20 border-white/30 text-white' 
                                                    : 'bg-slate-50 border-slate-200 text-slate-600'
                                            }`}>
                                                {day.status}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Selected Day Time Slots Grid */}
                        <div className="space-y-4 pt-4 border-t border-slate-100">
                            <div className="flex justify-between items-center text-right">
                                <div>
                                    <h3 className="font-black text-base text-slate-900">
                                        الأوقات المتاحة ليوم {selectedDay.day_name} ({selectedDay.date_formatted}):
                                    </h3>
                                    <p className="text-slate-400 text-xs font-bold mt-0.5">
                                        الأوقات الخضراء متاحة للحجز الفوري | الأوقات الحمراء محجوزة مسبقاً 🔴
                                    </p>
                                </div>
                                <div className="flex items-center gap-3 text-xs font-black">
                                    <span className="flex items-center gap-1.5 text-emerald-600">
                                        <span className="w-3 h-3 rounded-full bg-emerald-500" />
                                        متاح
                                    </span>
                                    <span className="flex items-center gap-1.5 text-rose-500">
                                        <span className="w-3 h-3 rounded-full bg-rose-500" />
                                        محجوز
                                    </span>
                                </div>
                            </div>

                            {selectedDay.is_friday ? (
                                <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                                    <span className="text-3xl">🌙</span>
                                    <p className="font-black text-slate-800 text-base">الجمعة إجازة رسمية للعيادة</p>
                                    <p className="text-slate-500 text-xs font-semibold">يرجى اختيار يوم آخر من الجدول السريع أعلاه للحجز.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 pt-2">
                                    {selectedDay.slots.map((slot) => {
                                        const isChosen = selectedSlot?.id === slot.id;
                                        
                                        if (!slot.is_available) {
                                            return (
                                                <button
                                                    key={slot.id}
                                                    type="button"
                                                    disabled
                                                    className="p-3.5 rounded-2xl border border-rose-200 bg-rose-50/60 text-rose-400 text-xs font-bold cursor-not-allowed opacity-70 flex flex-col items-center justify-center gap-1 line-through"
                                                >
                                                    <span>{slot.time}</span>
                                                    <span className="text-[9px] font-black bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full no-underline">
                                                        محجوز 🔴
                                                    </span>
                                                </button>
                                            );
                                        }

                                        return (
                                            <button
                                                key={slot.id}
                                                type="button"
                                                onClick={() => setSelectedSlot(slot)}
                                                className="p-3.5 rounded-2xl border text-xs font-black transition-all duration-200 flex flex-col items-center justify-center gap-1 hover:scale-105 shadow-xs"
                                                style={isChosen ? {
                                                    backgroundColor: primaryColor,
                                                    borderColor: primaryColor,
                                                    color: '#ffffff',
                                                    boxShadow: `0 6px 20px ${hexToRgba(primaryColor, '0.40')}`
                                                } : {
                                                    backgroundColor: '#f0fdf4',
                                                    borderColor: '#bbf7d0',
                                                    color: '#15803d'
                                                }}
                                            >
                                                <span>{slot.time}</span>
                                                <span className={`text-[9px] px-2 py-0.5 rounded-full ${isChosen ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                                                    {isChosen ? 'تم الاختيار ✓' : 'متاح 🟢'}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                    </div>
                </section>

                {/* ══════════════════════════════════════
                    3. BOOKING FORM SECTION
                ══════════════════════════════════════ */}
                <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 md:p-10 space-y-6">
                        
                        <div className="text-right space-y-1">
                            <h3 className="text-xl md:text-2xl font-black text-slate-900">
                                بيانات المريض وتأكيد الموعد 📝
                            </h3>
                            <p className="text-slate-500 text-xs md:text-sm font-medium">
                                قم بتعبئة اسمك ورقم الجوال لتأكيد الحجز فوراً وإرسال كود الموعد عبر الواتساب.
                            </p>
                        </div>

                        {/* Selected Time Summary Card */}
                        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-right">
                            <div className="space-y-1">
                                <span className="text-[11px] font-black text-indigo-600">الموعد المحدد للحجز:</span>
                                <p className="font-black text-base md:text-lg text-slate-900">
                                    يوم {selectedDay.day_name} ({selectedDay.date_formatted}) — {selectedSlot ? selectedSlot.time : 'يرجى اختيار وقت أعلاه ⬆️'}
                                </p>
                            </div>
                            <span className="px-4 py-2 rounded-xl bg-white text-indigo-700 font-black text-xs border border-indigo-200 shadow-xs shrink-0">
                                مع د. {doctor.name}
                            </span>
                        </div>

                        <form onSubmit={handleBookSubmit} className="space-y-6">
                            
                            {/* Consultation Type Radio Selection */}
                            <div className="space-y-2 text-right">
                                <label className="text-xs font-black text-slate-700">نوع الاستشارة المطلوبة:</label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setConsultationType('clinic_visit')}
                                        className={`p-4 rounded-2xl border text-right flex items-center gap-3 transition-all ${
                                            consultationType === 'clinic_visit'
                                                ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-500/20'
                                                : 'border-slate-200 bg-white hover:bg-slate-50'
                                        }`}
                                    >
                                        <span className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-xl shrink-0">
                                            🏥
                                        </span>
                                        <div>
                                            <p className="font-black text-xs md:text-sm text-slate-900">زيارة حضورية بمقر العيادة</p>
                                            <p className="text-[10px] text-slate-500 font-bold">الفحص الكشف الطبي والمباشر بالعيادة</p>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setConsultationType('video_consult')}
                                        className={`p-4 rounded-2xl border text-right flex items-center gap-3 transition-all ${
                                            consultationType === 'video_consult'
                                                ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-500/20'
                                                : 'border-slate-200 bg-white hover:bg-slate-50'
                                        }`}
                                    >
                                        <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl shrink-0">
                                            📹
                                        </span>
                                        <div>
                                            <p className="font-black text-xs md:text-sm text-slate-900">استشارة مرئية عن بعد (Online)</p>
                                            <p className="text-[10px] text-slate-500 font-bold">محادثة فيديو خاصة ومريحة من منزلك</p>
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Patient Info Fields */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-right">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-slate-700">اسم المريض الكامل *</label>
                                    <input 
                                        type="text" 
                                        required
                                        placeholder="اكتب اسمك الثلاثي"
                                        value={patientName}
                                        onChange={(e) => setPatientName(e.target.value)}
                                        className="w-full p-3.5 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 bg-slate-50"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-slate-700">رقم الجوال لتأكيد الموعد *</label>
                                    <input 
                                        type="tel" 
                                        required
                                        placeholder="05xxxxxxx"
                                        value={patientPhone}
                                        onChange={(e) => setPatientPhone(e.target.value)}
                                        className="w-full p-3.5 rounded-xl border border-slate-200 text-xs font-bold text-left focus:outline-none focus:ring-2 bg-slate-50"
                                        dir="ltr"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5 text-right">
                                <label className="text-xs font-black text-slate-700">سبب الزيارة أو الملاحظات الطبية (اختياري)</label>
                                <textarea 
                                    rows="3"
                                    placeholder="اكتب أي استفسار أو أعراض تريد إطلاع الطبيب عليها قبل الكشف..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="w-full p-3.5 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 bg-slate-50"
                                />
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || !selectedSlot}
                                className="w-full py-4 rounded-2xl text-white font-black text-sm hover:scale-102 transition-all shadow-xl flex items-center justify-center gap-2"
                                style={{ 
                                    background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                    boxShadow: `0 8px 24px ${hexToRgba(primaryColor, '0.35')}`
                                }}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span>جاري تأكيد حجز الموعد...</span>
                                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    </>
                                ) : (
                                    <span>تأكيد واستكمال الحجز فوراً ✨</span>
                                )}
                            </button>

                        </form>

                    </div>
                </section>

                {/* ══════════════════════════════════════
                    4. SUCCESS CONFIRMATION MODAL TICKET
                ══════════════════════════════════════ */}
                {bookingResult && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 text-center p-8 space-y-6 animate-in zoom-in-95 duration-300">
                            
                            <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-4xl text-emerald-500 mx-auto shadow-md">
                                ✓
                            </div>

                            <div className="space-y-2">
                                <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                                    تم تأكيد الموعد بنجاح 🎉
                                </span>
                                <h3 className="text-2xl font-black text-slate-900">تذكرة موعد الطبيب</h3>
                                <p className="text-slate-500 text-xs font-semibold">
                                    شكراً لك {patientName}. تم إرسال تفاصيل الموعد إلى قسم الاستقبال.
                                </p>
                            </div>

                            {/* Booking Ref Card */}
                            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-right space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-black text-slate-500">رقم مرجع الحجز:</span>
                                    <span className="text-sm font-black text-purple-700 font-mono bg-purple-50 px-3 py-1 rounded-lg border border-purple-200">
                                        {bookingResult.booking_ref}
                                    </span>
                                </div>
                                <div className="border-t border-slate-200/80 pt-2 space-y-1 text-xs font-bold text-slate-700">
                                    <p>👨‍⚕️ الطبيب: د. {doctor.name}</p>
                                    <p>📅 اليوم والتاريخ: {selectedDay.day_name} ({selectedDay.date_formatted})</p>
                                    <p>⏰ الوقت المحدد: {selectedSlot?.time}</p>
                                    <p>🏥 نوع الزيارة: {consultationType === 'clinic_visit' ? 'حضور بالعيادة' : 'استشارة مرئية'}</p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                <a 
                                    href={`https://wa.me/${(clinic?.phone || '0500000003').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`مرحباً، أود تأكيد موعدي رقم ${bookingResult.booking_ref} مع د. ${doctor.name} بتاريخ ${selectedDay.date_formatted}`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="py-3 px-4 rounded-xl bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors shadow"
                                >
                                    <span>تأكيد عبر الواتساب</span>
                                    <span>💬</span>
                                </a>

                                <button
                                    type="button"
                                    onClick={() => setBookingResult(null)}
                                    className="py-3 px-4 rounded-xl border border-slate-300 text-slate-700 font-black text-xs hover:bg-slate-50 transition-colors"
                                >
                                    إغلاق ومتابعة ✕
                                </button>
                            </div>

                        </div>
                    </div>
                )}

                {/* AI Chatbot Drawer for Doctor */}
                {isAiDrawerOpen && (
                    <DoctorAIChatDrawer
                        doctor={{ ...doctor, clinic }}
                        isOpen={isAiDrawerOpen}
                        onClose={() => setIsAiDrawerOpen(false)}
                    />
                )}

            </div>
        </ClinicLayout>
    );
}
