import React from 'react';

export default function IntroScreen({ onStart, starting, primaryColor, secondaryColor }) {
    return (
        <div className="bg-white rounded-3xl shadow-2xl border border-rose-100 p-8 md:p-12 text-center flex flex-col items-center space-y-6 max-w-3xl mx-auto animate-in fade-in duration-300">
            
            <div className="relative">
                <div className="w-24 h-24 rounded-full flex items-center justify-center text-4xl shadow-inner border border-rose-100 bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
                    🌸
                </div>
                <span className="absolute -bottom-1 -right-1 bg-rose-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md animate-pulse">
                    توعوي 100% ✨
                </span>
            </div>

            <div className="space-y-3">
                <span className="inline-block text-xs font-black px-4 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                    Women's Health Awareness Score
                </span>
                <h2 className="text-2xl md:text-4xl font-black text-slate-900 leading-tight">
                    🌸 مؤشر الوعي والعناية بصحة المرأة
                </h2>
                <p className="text-slate-600 text-sm md:text-base font-semibold max-w-xl mx-auto leading-relaxed">
                    دقيقة واحدة قد تساعدكِ على مراجعة بعض جوانب العناية بصحتكِ، واكتشاف إرشادات توعوية تناسب نمط حياتكِ.
                </p>
            </div>

            <div className="bg-rose-50/70 border border-rose-200/80 rounded-2xl p-4 text-xs text-rose-900 font-medium leading-relaxed max-w-xl text-right flex items-start gap-3">
                <span className="text-base shrink-0">ℹ️</span>
                <span>
                    <strong>تنبيه هام:</strong> هذا المؤشر توعوي ويعتمد على إجاباتكِ حول بعض العادات والممارسات الصحية، ولا يمثل تقييمًا طبيًا أو تشخيصًا لحالتكِ الصحية ولا يغني عن استشارة الطبيبة المختصة.
                </span>
            </div>

            <div className="pt-2 w-full max-w-md space-y-3">
                <button
                    onClick={onStart}
                    disabled={starting}
                    className={`w-full py-4 rounded-2xl text-white font-black text-base shadow-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                        starting ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105'
                    }`}
                    style={{
                        background: `linear-gradient(135deg, ${primaryColor || '#be185d'}, ${secondaryColor || '#d97706'})`,
                    }}
                >
                    {starting ? (
                        <span>جاري التحميل...</span>
                    ) : (
                        <>
                            <span>ابدئي الآن</span>
                            <span className="text-lg">←</span>
                        </>
                    )}
                </button>
                <p className="text-[11px] text-slate-400 font-bold">
                    8 أسئلة قصيرة • أقل من دقيقة • توعوي فقط
                </p>
            </div>

        </div>
    );
}
