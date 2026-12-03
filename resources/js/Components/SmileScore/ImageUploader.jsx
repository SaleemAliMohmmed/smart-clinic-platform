import React, { useRef } from 'react';

export default function ImageUploader({ onImageSelected, onCameraClick, primaryColor = '#0891b2' }) {
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => onImageSelected(img, event.target?.result);
            img.src = event.target?.result;
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="w-full max-w-xl mx-auto bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl text-center dir-rtl">
            {/* Header Icon */}
            <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-3xl shadow-inner animate-pulse">
                🦷
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-slate-900 mb-3 leading-relaxed md:leading-[1.65]">
                اكتشفي Smile Profile الخاص بك 🦷
            </h1>

            <p className="text-sm md:text-base text-slate-600 mb-8 leading-relaxed font-medium">
                ارفعي صورة واضحة لابتسامتك للحصول على تحليل بصري تعليمي سريع لمؤشرات تناسق ولون وانتظام الأسنان الظاهرة.
            </p>

            {/* Hidden File Input */}
            <input 
                type="file" 
                ref={fileInputRef} 
                accept="image/*" 
                onChange={handleFileChange} 
                className="hidden" 
            />

            {/* CTA Buttons */}
            <div className="space-y-3">
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl text-white font-black text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 group"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, #0e7490)` }}
                >
                    <svg className="w-6 h-6 text-white group-hover:rotate-12 transition-transform duration-300 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                    <span>📷 ارفعي صورة ابتسامتك</span>
                </button>

                <button
                    onClick={onCameraClick}
                    className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm md:text-base transition-colors"
                >
                    <svg className="w-5 h-5 text-slate-600 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 009.172 3H6.828a2 2 0 00-1.414.586L4.293 4.707A1 1 0 013.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                    <span>📸 استخدمي الكاميرا المباشرة</span>
                </button>
            </div>

            {/* Privacy Note */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
                <svg className="w-4 h-4 text-emerald-500 fill-current" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                <span>يتم استخدام الصورة لإجراء التحليل البصري التفاعلي فقط دون تخزين دائم.</span>
            </div>
        </div>
    );
}
