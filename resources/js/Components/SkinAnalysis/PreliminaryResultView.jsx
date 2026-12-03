import React, { useState } from 'react';
import axios from 'axios';

export default function PreliminaryResultView({
    overallScore = 68,
    sessionUuid,
    clinic,
    onLeadSuccess,
    primaryColor = '#d946ef'
}) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim() || !phone.trim()) {
            setErrorMsg('يرجى كتابة الاسم ورقم الجوال لمشاهدة التقرير الكامل.');
            return;
        }

        setSubmitting(true);
        setErrorMsg(null);

        try {
            const res = await axios.post(`/api/skin-analysis/lead/${clinic.slug}`, {
                session_uuid: sessionUuid,
                name: name.trim(),
                phone: phone.trim(),
            });

            if (res.data?.success) {
                onLeadSuccess(res.data);
            } else {
                setErrorMsg('حدث خطأ أثناء حفظ البيانات. يرجى المحاولة مرة أخرى.');
            }
        } catch (err) {
            console.error("Lead submission error:", err);
            setErrorMsg('تعذر حفظ البيانات حالياً. يرجى التأكد من الاتصال والمحاولة مجدداً.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 text-center dir-rtl">
            {/* Header Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black border border-emerald-200 shadow-sm">
                <span>اكتمل تحليل بشرتك بالذكاء الاصطناعي ✨</span>
            </div>

            {/* Score Showcase */}
            <div className="space-y-2">
                <div className="relative w-36 h-36 mx-auto rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 p-1.5 shadow-2xl flex items-center justify-center">
                    <div className="w-full h-full bg-white rounded-full flex flex-col items-center justify-center p-2">
                        <span className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                            {overallScore}
                        </span>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase">من 100</span>
                    </div>
                </div>

                <div className="space-y-1">
                    <h3 className="text-lg md:text-xl font-black text-slate-900">
                        المؤشر البصري العام
                    </h3>
                    <p className="text-xs text-slate-500 font-bold max-w-sm mx-auto leading-relaxed">
                        قراءة أولية بصرية لتوازن السطوح ومظهر الدهون والترطيب الظاهر في الصورة.
                    </p>
                </div>
            </div>

            {/* Gated Lead Capture Form Card */}
            <div className="bg-gradient-to-b from-slate-50 to-white rounded-3xl p-6 border border-slate-200 shadow-xl max-w-md mx-auto text-right space-y-4">
                <div className="space-y-1">
                    <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <span>📄 تقريرك التفصيلي التفاعلي جاهز</span>
                    </h4>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        أدخلي بياناتك لمشاهدة **خريطة البشرة** والتفاصيل الكاملة لمؤشرات الترطيب، المسام، والتوصيات والخدمات المناسبة لكِ.
                    </p>
                </div>

                {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3 pt-1">
                    <div>
                        <label className="block text-xs font-black text-slate-700 mb-1">
                            الاسم الكريـم:
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="مثال: نور الهاشمي"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 text-sm font-medium transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-black text-slate-700 mb-1">
                            رقم الجوال:
                        </label>
                        <input
                            type="tel"
                            required
                            placeholder="05XXXXXXXX"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 text-sm font-medium transition-all text-left dir-ltr"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-4 px-6 rounded-2xl text-white font-black text-base shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                        style={{ background: `linear-gradient(135deg, ${primaryColor}, #8b5cf6)` }}
                    >
                        {submitting ? (
                            <span>جاري التجهيز...</span>
                        ) : (
                            <>
                                <span>شاهد تفاصيل التقرير الكامل ✨</span>
                                <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </>
                        )}
                    </button>
                </form>

                <p className="text-[10px] text-slate-400 font-bold text-center">
                    🔒 نحافظ على خصوصية بياناتك ولن نتبادلها مع أي طرف ثالث.
                </p>
            </div>
        </div>
    );
}
