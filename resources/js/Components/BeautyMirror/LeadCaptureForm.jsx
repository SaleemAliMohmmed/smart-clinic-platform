import React, { useState } from 'react';

export default function LeadCaptureForm({ onSubmit, isSubmitting, primaryColor = '#be185d', secondaryColor = '#d97706' }) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [consent, setConsent] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!name.trim()) {
            alert('يرجى إدخال اسمك الكامل');
            return;
        }

        if (!phone.trim() || !/^05\d{8}$/.test(phone.trim())) {
            alert('يرجى إدخال رقم جوال سعودي صحيح يبدأ بـ 05 ويتكون من 10 أرقام');
            return;
        }

        if (!consent) {
            alert('يرجى الموافقة على شروط الخصوصية والإخلاء الطبي لتلقي الخطة');
            return;
        }

        onSubmit({ name, phone, email });
    };

    return (
        <div className="space-y-6 max-w-xl mx-auto text-right">
            <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-pink-50 border border-pink-100 flex items-center justify-center text-3xl shadow-inner mx-auto" style={{ color: primaryColor }}>
                    🎁
                </div>
                <h3 className="text-xl font-black text-slate-900">احصلي على تقرير محاكاتكِ وعرضكِ المجاني</h3>
                <p className="text-slate-500 text-xs md:text-sm font-semibold max-w-md mx-auto leading-relaxed">
                    سجلي اسمك ورقم الجوال لتلقي التقرير التفصيلي للتغييرات المقترحة، مع كود خصم خاص 15% على أول زيارة للعيادة.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6 md:p-8 rounded-3xl bg-slate-50 border border-slate-100 shadow-sm">
                {/* Full Name */}
                <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-slate-700">الاسم الكامل *</label>
                    <input 
                        type="text" 
                        required
                        placeholder="اكتبي اسمك هنا"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full p-3.5 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 bg-white"
                        style={{ '--tw-ring-color': primaryColor }}
                    />
                </div>

                {/* WhatsApp Phone */}
                <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-slate-700">رقم الجوال (واتساب) *</label>
                    <input 
                        type="tel" 
                        required
                        placeholder="05xxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full p-3.5 rounded-xl border border-slate-200 text-xs font-bold text-left focus:outline-none focus:ring-2 bg-white"
                        dir="ltr"
                        style={{ '--tw-ring-color': primaryColor }}
                    />
                    <p className="text-[9px] text-slate-400 font-semibold">تأكدي من صحة الرقم لتصلكِ الخطة عبر الواتساب</p>
                </div>

                {/* Email (Optional) */}
                <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-slate-700">البريد الإلكتروني (اختياري)</label>
                    <input 
                        type="email" 
                        placeholder="example@mail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-3.5 rounded-xl border border-slate-200 text-xs font-bold text-left focus:outline-none focus:ring-2 bg-white"
                        dir="ltr"
                        style={{ '--tw-ring-color': primaryColor }}
                    />
                </div>

                {/* Consent & Privacy Notice */}
                <div className="flex items-start gap-3 pt-2">
                    <input
                        id="consent-checkbox"
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-1 h-4.5 w-4.5 rounded border-slate-300 text-pink-600 focus:ring-pink-500"
                    />
                    <label htmlFor="consent-checkbox" className="text-[10px] text-slate-500 font-semibold leading-relaxed cursor-pointer select-none">
                        أوافق على معالجة بياناتي محلياً لتوليد التقرير وإرساله لي، وأقر بأنني قرأت وفهمت إخلاء المسؤولية الطبي الموضح أدناه.
                    </label>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl text-white font-black text-xs md:text-sm hover:scale-102 transition-all shadow-lg flex items-center justify-center gap-2"
                    style={{ 
                        background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                        boxShadow: `0 6px 20px rgba(190, 24, 93, 0.3)`
                    }}
                >
                    {isSubmitting ? (
                        <>
                            <span>جاري إرسال طلبك...</span>
                            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </>
                    ) : (
                        <span>تأكيد وإرسال التقرير والخصم ✨</span>
                    )}
                </button>
            </form>

            {/* Medical Disclaimer */}
            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-100/50 space-y-1.5">
                <span className="inline-block text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase tracking-wider">
                    إخلاء مسؤولية طبي
                </span>
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                    هذه المحاكاة البصرية هي لأغراض توضيحية وإرشادية فقط لمساعدتك في فهم الخيارات التجميلية المتاحة. لا تعتبر هذه النتائج توقعات طبية نهائية أو مضمونة، وتختلف النتائج الفعلية لكل مريض. لا يمكن تحديد الإجراء النهائي والجرعات إلا بعد الكشف السريري والتقييم المباشر من قِبل الطبيب المختص في العيادة.
                </p>
            </div>
        </div>
    );
}
