import React, { useState } from 'react';
import axios from 'axios';

export default function PdfLeadMagnet({ sessionUuid, clinic, primaryColor = '#0891b2' }) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [consent, setConsent] = useState(true);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [whatsappUrl, setWhatsappUrl] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !phone) {
            setError('يرجى إدخال الاسم ورقم الجوال لطلب الدليل.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const res = await axios.post('/api/dental-health-quiz/lead', {
                session_uuid: sessionUuid,
                name,
                phone,
                email,
                consent,
            });

            if (res.data?.success) {
                setSubmitted(true);
                setWhatsappUrl(res.data.whatsapp_url || '');
            } else {
                setError('حدث خطأ أثناء إرسال البيانات، يرجى المحاولة مرة أخرى.');
            }
        } catch (err) {
            console.error("Quiz lead error:", err);
            setError('فشل إرسال البيانات، يرجى التأكد من اتصال الإنترنت.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl text-center space-y-4 dir-rtl animate-fadeIn">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-3xl">
                    🎉
                </div>
                <h3 className="text-xl md:text-2xl font-black">
                    تم تجهيز دليلك المجاني بنجاح!
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                    شكراً لك يا {name}. يمكنك الآن تحميل الدليل مباشرة أو إرسال نسخة منه إلى الواتساب الخاص بك.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    {whatsappUrl && (
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-3.5 px-6 rounded-2xl text-white font-black text-sm shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2"
                            style={{ background: primaryColor }}
                        >
                            <span>إرسال الدليل عبر WhatsApp 💬</span>
                        </a>
                    )}

                    <a
                        href="/images/dental-care-guide-sample.pdf"
                        download="دليل_العناية_بالأسنان.pdf"
                        className="py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-sm shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2"
                    >
                        <span>📥 تحميل الدليل المباشر (PDF)</span>
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl text-right dir-rtl space-y-4">
            <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-3xl shadow-inner">
                    🎁
                </div>
                <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-1">
                    احصلي على دليل العناية بالأسنان مجاناً 🦷
                </h3>
                <p className="text-xs text-slate-500 font-medium max-w-md mx-auto">
                    دليل شامل يغطي أهم نصائح العناية باللثة والتنظيف والفرشاة المائية والحد من التسوس.
                </p>
            </div>

            {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs font-bold text-center border border-red-100">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        الاسم الكـامل *
                    </label>
                    <input
                        type="text"
                        required
                        placeholder="مثال: سارة محمد"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full py-3 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 font-medium"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        رقم الجوال / الواتساب *
                    </label>
                    <input
                        type="tel"
                        required
                        placeholder="05xxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full py-3 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 font-medium dir-ltr text-right"
                    />
                </div>

                <div className="flex items-start gap-2 pt-1">
                    <input
                        type="checkbox"
                        id="consent"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 shrink-0"
                    />
                    <label htmlFor="consent" className="text-[11px] text-slate-500 font-medium leading-tight">
                        أوافق على استخدام بياناتي للتواصل معي بخصوص خدمات ومواعيد {clinic.name}.
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-xl text-white font-black text-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                    style={{ background: primaryColor }}
                >
                    {loading ? (
                        <span>جاري إرسال الطلب...</span>
                    ) : (
                        <span>أرسل لي الدليل المجاني 🎁</span>
                    )}
                </button>
            </form>
        </div>
    );
}
