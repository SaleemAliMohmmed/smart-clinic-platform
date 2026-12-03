import React from 'react';
import { Link } from '@inertiajs/react';

export default function SuccessScreen({ 
    pdfUrl, 
    whatsappUrl, 
    clinicSlug, 
    onReset, 
    primaryColor 
}) {
    return (
        <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 p-8 md:p-12 text-center flex flex-col items-center space-y-6 max-w-2xl mx-auto dir-rtl animate-in fade-in duration-300">
            
            <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-3xl flex items-center justify-center shadow-inner">
                ✓
            </div>

            <div className="space-y-2">
                <span className="text-xs font-black px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block">
                    تم إرسال الدليل وتوليد التقرير بنجاح 🎉
                </span>
                <h3 className="text-2xl md:text-3xl font-black text-slate-900">
                    دليلكِ الشخصي جاهز الآن!
                </h3>
                <p className="text-slate-600 text-xs md:text-sm font-medium max-w-md mx-auto leading-relaxed">
                    شكراً لكِ. تم تجهيز ملف التقرير ودليل العناية بصحة المرأة الخاص بكِ.
                </p>
            </div>

            {/* Action Buttons */}
            <div className="w-full space-y-3 pt-2 max-w-md">
                
                {/* WhatsApp Button */}
                {whatsappUrl && (
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm md:text-base shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2"
                    >
                        <span>💬 افتحي محادثة WhatsApp للحصول على الدليل والاستفسار</span>
                    </a>
                )}

                {/* PDF Download Button */}
                {pdfUrl && (
                    <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs md:text-sm shadow-md transition-all flex items-center justify-center gap-2"
                    >
                        <span>📄 تحميل التقرير مباشره (PDF)</span>
                    </a>
                )}

                {/* Direct Booking Link */}
                <Link
                    href={`/${clinicSlug}/contact`}
                    className="w-full py-3.5 rounded-2xl text-white font-black text-xs md:text-sm shadow-md transition-all block text-center"
                    style={{ backgroundColor: primaryColor || '#be185d' }}
                >
                    📅 احجزي موعدكِ الآن بالعيادة ←
                </Link>

                <button
                    type="button"
                    onClick={onReset}
                    className="text-xs text-slate-400 font-bold hover:text-slate-600 pt-2 block mx-auto underline"
                >
                    إعادة التقييم مرة أخرى 🔄
                </button>

            </div>

        </div>
    );
}
