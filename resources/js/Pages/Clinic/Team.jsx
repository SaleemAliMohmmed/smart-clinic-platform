import React, { useState, useEffect } from 'react';
import ClinicLayout from '@/Layouts/ClinicLayout';
import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import DoctorCard from '@/Components/DoctorAI/DoctorCard';
import DoctorAIChatDrawer from '@/Components/DoctorAI/DoctorAIChatDrawer';

export default function Team({ teamMembers = [] }) {
    const { clinic } = usePage().props;
    const clinicName     = clinic?.name || 'العيادة';
    const primaryColor   = clinic?.primary_color  || '#be185d';
    const secondaryColor = clinic?.secondary_color || '#d97706';

    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    useEffect(() => {
        if (clinic?.id) {
            axios.get(`/api/doctor-ai/doctors?clinic_id=${clinic.id}`)
                .then(res => {
                    if (res.data.success && res.data.doctors.length > 0) {
                        setDoctors(res.data.doctors);
                    }
                })
                .catch(err => console.error("Failed fetching doctors:", err));
        }
    }, [clinic?.id]);

    const handleAskDoctor = (doc) => {
        setSelectedDoctor(doc);
        setIsChatOpen(true);
    };

    const handleBookDoctor = (doc) => {
        const slug = clinic?.slug || 'default';
        window.location.href = `/${slug}/doctors/${doc.id}`;
    };

    return (
        <ClinicLayout>
            <Head title={`طاقم الأطباء والاستشارات الذكية - ${clinicName}`} />

            {/* ══════════════════════════════════════
                HERO BANNER — Modern Luxury Aesthetic
            ══════════════════════════════════════ */}
            <section className="relative overflow-hidden py-24 md:py-32 bg-slate-950 text-white">
                {/* Dark Luxury Backdrop */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 opacity-95" />
                
                {/* Glowing Ambient Light Orbs */}
                <div
                    className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-30 blur-3xl pointer-events-none"
                    style={{ background: primaryColor }}
                />
                <div
                    className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full opacity-25 blur-3xl pointer-events-none"
                    style={{ background: secondaryColor }}
                />

                {/* Decorative Glass Rings */}
                <div className="absolute top-1/2 right-10 -translate-y-1/2 w-80 h-80 rounded-full border border-white/10 pointer-events-none hidden md:block" />
                <div className="absolute top-1/2 left-10 -translate-y-1/2 w-60 h-60 rounded-full border border-white/5 pointer-events-none hidden md:block" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-5">
                    {/* Glassmorphism Badge */}
                    <div className="inline-flex items-center gap-2 text-xs font-black px-5 py-2 rounded-full bg-white/10 backdrop-blur-xl text-white border border-white/20 shadow-2xl">
                        <span className="text-sm">💬</span>
                        <span>الكفاءات الطبية والمساعد الذكي</span>
                    </div>

                    {/* High-Contrast Modern Headline */}
                    <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-white leading-relaxed md:leading-[1.65] tracking-tight">
                        نخبة من الاستشاريين والأطباء<br />
                        <span className="bg-gradient-to-r from-amber-200 via-pink-300 to-indigo-200 bg-clip-text text-transparent drop-shadow-md">
                            اسألي طبيبك الذكي قبل الحجز 🤖
                        </span>
                    </h1>

                    {/* Subtitle */}
                    <p className="text-slate-300 text-sm md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        استفسري عن تفاصيل الجلسات، الأسعار، وخطوات الإجراء مباشرة مع المساعد الذكي لكل طبيب قبل حجز موعدك.
                    </p>
                </div>
            </section>

            <div className="h-1.5"
                 style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor}, ${primaryColor})` }} />

            {/* DOCTORS GRID WITH AI ASK FEATURE */}
            <section className="py-20 bg-slate-50 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900">أطباء المجمع والمساعد الذكي الخاص</h2>
                        <p className="text-slate-500 text-xs md:text-sm">اضغطي على "اسألي قبل الحجز" للتحدث فوراً مع المساعد الذكي الخاص بطبيبك</p>
                    </div>

                    {doctors.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {doctors.map((doc) => (
                                <DoctorCard 
                                    key={doc.id} 
                                    doctor={{ ...doc, clinic }} 
                                    onAskClick={handleAskDoctor}
                                    onBookClick={handleBookDoctor}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {teamMembers.map((member) => (
                                <DoctorCard 
                                    key={member.id} 
                                    doctor={{ ...member, clinic }} 
                                    onAskClick={handleAskDoctor}
                                    onBookClick={handleBookDoctor}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Doctor AI Chat Side Drawer / Bottom Sheet */}
            <DoctorAIChatDrawer 
                doctor={selectedDoctor}
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
            />
        </ClinicLayout>
    );
}
