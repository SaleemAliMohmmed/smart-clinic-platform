import React, { useEffect, useState } from 'react';

export default function AnalysisProgress({ previewUrl, primaryColor = '#d946ef' }) {
    const [currentStep, setCurrentStep] = useState(0);

    const steps = [
        "1. التحقق من الوجه وجودة الصورة 🔍",
        "2. تحديد ملامح ومناطق البشرة 📐",
        "3. قراءة المؤشرات البصرية ومظهر السطح 🧴",
        "4. إعداد التقرير التوعوي والتوصيات ✨"
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
        }, 1100);
        return () => clearInterval(interval);
    }, [steps.length]);

    return (
        <div className="space-y-6 text-center dir-rtl py-4">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center justify-center gap-2">
                <span>جاري تحليل بشرتك بالذكاء الاصطناعي...</span>
                <span className="w-3 h-3 rounded-full bg-pink-500 animate-ping" />
            </h2>

            {/* Photo Scanner Box */}
            <div className="relative w-56 h-56 mx-auto rounded-3xl overflow-hidden border-4 border-white shadow-2xl bg-slate-900">
                {previewUrl && (
                    <img
                        src={previewUrl}
                        alt="Skin Face Preview"
                        className="w-full h-full object-cover opacity-90"
                    />
                )}

                {/* Laser Scanning Line */}
                <div
                    className="absolute inset-x-0 z-20 h-1.5 rounded-full shadow-[0_0_20px_#ec4899,0_0_10px_#f472b6] animate-[scan_2s_infinite_ease-in-out] pointer-events-none"
                    style={{ background: 'linear-gradient(90deg, transparent 0%, #f472b6 25%, #ec4899 50%, #f472b6 75%, transparent 100%)' }}
                />

                {/* Grid Target Frame */}
                <div className="absolute inset-4 border border-pink-400/40 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                    <div className="flex justify-between text-[10px] text-pink-300 font-mono">
                        <span>[FACE_DETECTED]</span>
                        <span>[SKIN_ROI]</span>
                    </div>
                    <div className="w-20 h-10 mx-auto rounded-xl border border-dashed border-pink-400/80 bg-pink-500/10 flex items-center justify-center">
                        <span className="text-[9px] font-bold text-pink-200">[ANALYZING]</span>
                    </div>
                </div>
            </div>

            {/* Dynamic Step Badges */}
            <div className="space-y-2 max-w-sm mx-auto text-xs md:text-sm font-bold text-slate-600">
                {steps.map((text, idx) => {
                    const isDone = idx < currentStep;
                    const isCurrent = idx === currentStep;

                    return (
                        <div
                            key={idx}
                            className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-between ${
                                isDone
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : isCurrent
                                    ? 'bg-pink-50 border-pink-300 text-pink-700 animate-pulse'
                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                        >
                            <span>{text}</span>
                            <span>{isDone ? '✓' : isCurrent ? '⚡' : '⏳'}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
