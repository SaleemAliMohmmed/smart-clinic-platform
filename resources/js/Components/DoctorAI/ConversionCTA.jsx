import React from 'react';

export default function ConversionCTA({ doctor, onWhatsAppClick, onBookingClick, primaryColor, secondaryColor }) {
    if (!doctor) return null;

    return (
        <div className="my-4 p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg border border-slate-700 animate-in fade-in duration-300 text-right dir-rtl">
            <div className="flex items-center gap-2 mb-2 text-amber-400">
                <svg className="w-4 h-4 shrink-0 fill-current text-amber-400" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-xs font-black">هل ترغبين في إرسال استفسارك لفريق العيادة؟</span>
            </div>
            
            <p className="text-[11.5px] text-slate-300 mb-3.5 leading-relaxed">
                يسعد فريق عيادة د. {doctor.name} بمساعدتك مباشرة، تأكيد توفر المواعيد، أو الإجابة على أي استفسارات تخص الإجراء.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
                {/* WhatsApp Button */}
                <button
                    onClick={onWhatsAppClick}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
                >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7z" />
                    </svg>
                    <span>💬 تحدثي مع فريق العيادة</span>
                </button>

                {/* Booking Button */}
                <button
                    onClick={onBookingClick}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-white font-bold text-xs shadow-md transition-all active:scale-95"
                    style={{
                        background: `linear-gradient(135deg, ${primaryColor || '#be185d'}, ${secondaryColor || '#d97706'})`
                    }}
                >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    <span>📅 احجزي موعداً الآن</span>
                </button>
            </div>
        </div>
    );
}
