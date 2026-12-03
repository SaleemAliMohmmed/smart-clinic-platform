import React from 'react';

export default function BookingCTA({ onDoctorConsult, onWhatsAppClick, primaryColor = '#d946ef' }) {
    return (
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-2xl text-center space-y-4 dir-rtl">
            <h3 className="text-xl md:text-2xl font-black">
                هل تريدين معرفة الخيار الأنسب لبشرتك؟ 🩺
            </h3>
            <p className="text-xs md:text-sm text-slate-300 max-w-md mx-auto leading-relaxed font-medium">
                تحدثي مباشر عبر الواتساب أو احجزي موعد استشارة مع مختصة الجلدية والتجميل بمجمعنا لمناقشة نتائج التحليل والتوصيات.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                    onClick={onDoctorConsult}
                    className="py-4 px-7 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-sm md:text-base shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                    <span>🩺 احجزي استشارة مع مختصة</span>
                </button>

                <button
                    onClick={onWhatsAppClick}
                    className="py-4 px-7 rounded-2xl text-white font-black text-sm md:text-base shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/40"
                >
                    <span>💬 تواصلي عبر WhatsApp</span>
                </button>
            </div>
        </div>
    );
}
