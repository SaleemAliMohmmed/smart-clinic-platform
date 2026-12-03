import React, { useState } from 'react';

export default function LeadForm({ onSubmit, loading, primaryColor, secondaryColor }) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('يرجى كتابة الاسم الكريم.');
            return;
        }

        const cleanPhone = phone.replace(/[^0-9+]/g, '');
        if (!cleanPhone || cleanPhone.length < 8) {
            setError('يرجى كتابة رقم جوال صحيح.');
            return;
        }

        onSubmit({ name: name.trim(), phone: cleanPhone, email: email.trim() });
    };

    return (
        <div className="bg-white rounded-3xl shadow-2xl border border-rose-100 p-6 md:p-10 max-w-xl mx-auto space-y-6 dir-rtl text-right animate-in fade-in duration-300">
            
            <div className="text-center space-y-2">
                <span className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-2xl flex items-center justify-center mx-auto shadow-inner">
                    📄
                </span>
                <h3 className="text-xl md:text-2xl font-black text-slate-900">
                    أدخلي بياناتكِ لاستلام الدليل
                </h3>
                <p className="text-slate-500 text-xs md:text-sm font-medium">
                    سيتم تجهيز دليل العناية الشخصي فوراً وإرساله لكِ مباشرة.
                </p>
            </div>

            {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="block text-xs font-black text-slate-700">
                        الاسم الكريم <span className="text-rose-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="أدخلي اسمكِ الكريم"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 text-sm font-semibold transition-all"
                    />
                </div>

                <div className="space-y-1.5">
                    <label className="block text-xs font-black text-slate-700">
                        رقم الجوال (واتساب) <span className="text-rose-500">*</span>
                    </label>
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="05xxxxxxxx"
                        required
                        dir="ltr"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 text-sm font-semibold transition-all text-right"
                    />
                </div>

                <div className="space-y-1.5">
                    <label className="block text-xs font-black text-slate-700">
                        البريد الإلكتروني <span className="text-slate-400 font-normal">(اختياري)</span>
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="example@mail.com"
                        dir="ltr"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 text-sm font-semibold transition-all text-right"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-4 rounded-2xl text-white font-black text-sm md:text-base shadow-xl transition-all flex items-center justify-center gap-2 ${
                        loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02]'
                    }`}
                    style={{
                        background: `linear-gradient(135deg, ${primaryColor || '#be185d'}, ${secondaryColor || '#d97706'})`,
                    }}
                >
                    {loading ? (
                        <span>جاري إنشاء الدليل...</span>
                    ) : (
                        <>
                            <span>📱 أرسل دليلي عبر WhatsApp</span>
                            <span>←</span>
                        </>
                    )}
                </button>
            </form>

            <p className="text-[10px] text-slate-400 font-bold text-center">
                🔒 نلتزم بالسرية التامة لبياناتكِ وعدم مشاركتها مع أي أطراف خارجية.
            </p>

        </div>
    );
}
