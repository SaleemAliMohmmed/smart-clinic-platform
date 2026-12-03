import React from 'react';

export default function DoctorCard({ doctor, onAskClick, onBookClick }) {
    if (!doctor) return null;

    const primaryColor = doctor.clinic?.primary_color || '#be185d';
    const secondaryColor = doctor.clinic?.secondary_color || '#d97706';

    const clinicSlug = doctor.clinic?.slug || 'bloom-womens-health';
    const doctorProfileUrl = `/${clinicSlug}/doctors/${doctor.id}`;

    const isWomenHealth = (doctor.clinic?.clinic_type || '').includes('women') || (doctor.clinic?.name || '').includes('مرأة') || (doctor.clinic?.name || '').includes('حمل');
    const isBeauty = (doctor.clinic?.clinic_type || 'beauty') === 'beauty';
    
    const askButtonText = isWomenHealth 
        ? `استشيري د. ${doctor.name.replace(/^دك?تورة?\s*/, '')} قبل الحجز 💬` 
        : (isBeauty ? `اسألي ${doctor.name} قبل الحجز 💬` : `استفسر من ${doctor.name} قبل الحجز 💬`);

    const handleNavigateToDoctor = () => {
        if (onBookClick) {
            onBookClick(doctor);
        } else {
            window.location.href = doctorProfileUrl;
        }
    };

    return (
        <div className="group relative bg-white rounded-3xl border border-slate-100 p-5 md:p-6 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden text-right dir-rtl">
            {/* Top accent glow */}
            <div 
                className="absolute top-0 right-0 left-0 h-1.5 transition-all duration-300 group-hover:h-2"
                style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})` }}
            />

            <div>
                {/* Doctor Photo & Verified Badge (Clickable to profile) */}
                <div 
                    onClick={handleNavigateToDoctor}
                    className="flex items-center gap-4 mb-4 cursor-pointer group/header"
                    title={`عرض البروفايل الخاص بد. ${doctor.name}`}
                >
                    <div className="relative shrink-0">
                        <img 
                            src={doctor.photo_path || doctor.image_path || '/images/doctor-placeholder.jpg'} 
                            alt={doctor.name} 
                            className="w-16 h-16 md:w-20 md:h-20 rounded-2xl object-cover border-2 border-slate-100 shadow-sm group-hover/header:scale-105 transition-transform duration-300"
                        />
                        {doctor.is_verified && (
                            <span 
                                className="absolute -bottom-1 -left-1 bg-white text-emerald-500 rounded-full p-0.5 shadow-sm border border-emerald-100 flex items-center justify-center"
                                title="طبيب موثق ومعتمد"
                            >
                                <svg className="w-4 h-4 fill-emerald-500 text-white" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </span>
                        )}
                    </div>

                    <div className="space-y-1 text-right flex-grow">
                        <div className="flex items-center gap-1.5 justify-start">
                            <h3 className="text-base md:text-lg font-black text-slate-900 group-hover/header:text-primary transition-colors">
                                {doctor.name}
                            </h3>
                            <svg className="w-4 h-4 text-emerald-500 shrink-0 fill-current" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="text-xs font-bold text-amber-600 leading-tight">
                            {doctor.title}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-1 font-medium">
                            {doctor.specialty}
                        </p>
                    </div>
                </div>

                {/* Bio snippet */}
                {doctor.bio && (
                    <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-2 text-right bg-slate-50/70 p-2.5 rounded-xl border border-slate-100">
                        {doctor.bio}
                    </p>
                )}

                {/* Services Pills */}
                {doctor.services && doctor.services.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5 justify-start">
                        {doctor.services.slice(0, 3).map((svc) => (
                            <span 
                                key={svc.id} 
                                className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/60"
                            >
                                {svc.name}
                            </span>
                        ))}
                        {doctor.services.length > 3 && (
                            <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-50 text-slate-400">
                                +{doctor.services.length - 3} خدمات أخرى
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
                {/* Ask Doctor AI Button */}
                <button
                    onClick={() => onAskClick && onAskClick(doctor)}
                    className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-white font-black text-xs md:text-sm shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-95 group/btn"
                    style={{
                        background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                    }}
                >
                    <svg className="w-4 h-4 text-white animate-bounce group-hover/btn:animate-none fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zm-4 0h-2v2h2V9z" clipRule="evenodd" />
                    </svg>
                    <span>{askButtonText}</span>
                </button>

                {/* Direct Booking Link (Transfers user to Doctor Profile with Calendar) */}
                <button
                    onClick={handleNavigateToDoctor}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs transition-all shadow-sm hover:scale-[1.01]"
                >
                    <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    <span>احجز الآن وتصفح المواعيد المتاحة 📅</span>
                </button>
            </div>
        </div>
    );
}
