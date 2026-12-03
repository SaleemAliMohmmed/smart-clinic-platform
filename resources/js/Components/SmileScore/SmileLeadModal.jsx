import React, { useState } from 'react';
import axios from 'axios';

export default function SmileLeadModal({ sessionUuid, preselectedService, onClose, primaryColor = '#0891b2' }) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [selectedService, setSelectedService] = useState(preselectedService || 'تقييم الابتسامة المباشر');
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
            const res = await axios.post('/api/smile/lead', {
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
            console.error("Lead submission error:", err);
            setError('فشل إرسال البيانات، يرجى التأكد من الاتصال بالإنترنت.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 dir-rtl animate-fadeIn">
            <div className="w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl relative border border-slate-100">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 left-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center"
                >
                    ✕
                </button>

                <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-2xl shadow-inner">
                        📲
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-1">
                        أرسلي النتيجة لطبيب الأسنان
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                        أدخلي بياناتك لإرسال نتيجة Smile Profile عبر الواتساب والحصول على موعد استشارة.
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

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            الخدمة المرغوبة للاستفسار
                        </label>
                        <select
                            value={selectedService}
                            onChange={(e) => setSelectedService(e.target.value)}
                            className="w-full py-3 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 font-medium bg-white"
                        >
                            <option value="تبييض الأسنان الاحترافي">✨ تبييض الأسنان الاحترافي</option>
                            <option value="تقويم الأسنان و Invisalign">🦷 تقويم الأسنان الشفاف Invisalign</option>
                            <option value="تجميل وتصميم الابتسامة (فينير ولومينير)">😁 تصميم الابتسامة (الفينير واللومينير)</option>
                            <option value="زراعة الأسنان المتطورة">🌱 زراعة الأسنان المتطورة</option>
                            <option value="استشارة أسنان عامة">🩺 استشارة أسنان عامة</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 px-6 rounded-xl text-white font-black text-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                        style={{ background: primaryColor }}
                    >
                        {loading ? (
                            <span>جاري التوجيه للواتساب...</span>
                        ) : (
                            <>
                                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                                </svg>
                                <span>إرسال النتيجة عبر الواتساب 💬</span>
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
