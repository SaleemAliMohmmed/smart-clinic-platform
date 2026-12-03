import React, { useState } from 'react';
import axios from 'axios';

export default function ReportLeadModal({ sessionUuid, preselectedService, onClose, primaryColor = '#0891b2' }) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [selectedService, setSelectedService] = useState(preselectedService || 'استشارة تقييم الابتسامة الشاملة');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !phone) {
            setError('يرجى إدخال الاسم ورقم الجوال لمتابعة الطلب.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const res = await axios.post('/api/dental-quiz/lead', {
                session_uuid: sessionUuid,
                name,
                phone,
                selected_service: selectedService,
            });

            if (res.data?.success && res.data?.whatsapp_url) {
                window.open(res.data.whatsapp_url, '_blank');
                onClose();
            } else {
                setError('حدث خطأ أثناء معالجة الطلب، يرجى المحاولة مرة أخرى.');
            }
        } catch (err) {
            console.error("Quiz Lead submission error:", err);
            setError('فشل إرسال البيانات، يرجى التأكد من الاتصال بالإنترنت.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 dir-rtl animate-fadeIn">
            <div className="w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl relative border border-slate-100">
                <button
                    onClick={onClose}
                    className="absolute top-4 left-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center"
                >
                    ✕
                </button>

                <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-2xl shadow-inner">
                        📑
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-1">
                        احصلي على تقريرك التفاعلي المجاني 🦷
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                        أدخلي بياناتك لإرسال التقرير عبر الواتساب ومناقشة الخيارات مع عيادتنا.
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-xs font-bold text-center border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 text-right">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            الاسم الكـامل *
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="مثال: نور الهاشمي"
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

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            الخدمة التي تودين استكشافها مع الطبيب
                        </label>
                        <input
                            type="text"
                            value={selectedService}
                            onChange={(e) => setSelectedService(e.target.value)}
                            className="w-full py-3 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 font-medium bg-slate-50"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 px-6 rounded-xl text-white font-black text-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                        style={{ background: primaryColor }}
                    >
                        {loading ? (
                            <span>جاري تجهيز التقرير والتوجيه...</span>
                        ) : (
                            <>
                                <span>أرسل لي تقريري عبر الواتساب 💬</span>
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
