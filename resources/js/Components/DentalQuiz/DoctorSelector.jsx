import React from 'react';

export default function DoctorSelector({ doctors, onSelectDoctor }) {
    if (!doctors || doctors.length === 0) return null;

    return (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl text-right dir-rtl space-y-4">
            <div>
                <span className="text-xs font-black text-cyan-600 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-100">
                    استشارة مباشرة مع الطبيب 👨‍⚕️
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">
                    هل تريدين مناقشة النتيجة مع أحد أطبائنا؟
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                    يمكنك اختيار الطبيب للبدء بمحادثة المساعد الذكي الخاص بالطبيب قبل الحجز.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {doctors.slice(0, 3).map((doc) => (
                    <button
                        key={doc.id}
                        onClick={() => onSelectDoctor(doc)}
                        className="p-4 rounded-2xl border border-slate-100 hover:border-cyan-300 bg-slate-50/50 hover:bg-cyan-50/30 transition-all text-right flex items-center gap-3 group"
                    >
                        <img 
                            src={doc.photo_path || '/images/doctor-placeholder.jpg'} 
                            alt={doc.name} 
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 group-hover:scale-105 transition-transform"
                        />
                        <div className="overflow-hidden">
                            <h4 className="text-sm font-black text-slate-900 group-hover:text-cyan-700 transition-colors line-clamp-1">
                                {doc.name}
                            </h4>
                            <p className="text-[11px] text-amber-600 font-bold line-clamp-1">
                                {doc.title}
                            </p>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}
