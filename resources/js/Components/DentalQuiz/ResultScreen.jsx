import React from 'react';
import RecommendationCard from './RecommendationCard';
import DoctorSelector from './DoctorSelector';

export default function ResultScreen({ 
    recommendations = [], 
    answers, 
    doctors = [], 
    onOpenReportModal, 
    onDoctorSelect,
    primaryColor = '#0891b2' 
}) {
    return (
        <div className="w-full max-w-2xl mx-auto space-y-6 dir-rtl animate-fadeIn">
            {/* Header Result Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl relative overflow-hidden text-right">
                <div 
                    className="absolute top-0 right-0 left-0 h-2"
                    style={{ background: `linear-gradient(90deg, ${primaryColor}, #0284c7)` }}
                />

                <span className="inline-block px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-black mb-3 border border-cyan-100">
                    نتيجة تقييم الابتسامة التفاعلي ✨
                </span>

                <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2">
                    بناءً على إجاباتك ✨
                </h2>

                <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed mb-6">
                    هناك بعض خيارات ومجالات العناية بأسنانك التي يمكنك مناقشتها مع طبيب الأسنان في استشارتك القادمة.
                </p>

                {/* Recommendations Grid */}
                <div className="space-y-4">
                    <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                        <span>خيارات يمكنك مناقشتها مع الطبيب:</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {recommendations.map((rec, idx) => (
                            <RecommendationCard
                                key={idx}
                                rank={idx + 1}
                                recommendation={rec}
                                onSelectService={(title) => onOpenReportModal(title)}
                            />
                        ))}
                    </div>
                </div>

                {/* Educational Disclaimer Banner */}
                <div className="mt-8 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 leading-relaxed flex items-start gap-2.5">
                    <span className="text-base text-cyan-600 shrink-0">💡</span>
                    <span>
                        <strong>قاعدة شفافة:</strong> هذه التوصيات هي فئات خدمات استرشادية مبنية على الاختيارات المسجلة، وليست تشخيصاً طبياً أو وصفة علاجية. الفحص السريري المباشر هو الوحيد الذي يحدد الخطة العلاجية الدقيقة.
                    </span>
                </div>
            </div>

            {/* Doctor Selection Card */}
            <DoctorSelector 
                doctors={doctors} 
                onSelectDoctor={onDoctorSelect} 
            />

            {/* Free Report Lead CTA Card */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-white/10 flex items-center justify-center text-xl">
                    📑
                </div>
                <h3 className="text-xl md:text-2xl font-black">
                    احصلي على تقريرك التفاعلي المجاني 🦷
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                    احتفظي بنتيجتك وتعرّفي على التفاصيل التي يمكنك مناقشتها مع طبيب الأسنان.
                </p>

                <div className="pt-2">
                    <button
                        onClick={() => onOpenReportModal()}
                        className="w-full sm:w-auto py-4 px-8 rounded-2xl text-white font-black text-sm md:text-base shadow-lg transition-transform hover:scale-[1.02] active:scale-95 inline-flex items-center justify-center gap-2"
                        style={{ background: primaryColor }}
                    >
                        <span>أرسل لي تقريري المجاني عبر الواتساب 💬</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
