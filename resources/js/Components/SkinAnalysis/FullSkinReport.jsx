import React from 'react';
import SkinMap from './SkinMap';
import SkinMetricCard from './SkinMetricCard';
import CareRecommendations from './CareRecommendations';
import SuggestedServices from './SuggestedServices';
import BookingCTA from './BookingCTA';

export default function FullSkinReport({
    result,
    overallScore = 68,
    previewUrl,
    clinic,
    services = [],
    doctors = [],
    onBookService,
    onDoctorConsult,
    onWhatsAppClick,
    primaryColor = '#d946ef'
}) {
    const dimensions = result?.dimensions || {
        surface_appearance: { score: 73, level: 'good', label: 'مظهر سطح البشرة' },
        visible_hydration: { score: 44, level: 'moderate', label: 'الترطيب الظاهر' },
        visible_oiliness: { score: 76, level: 'high', label: 'مظهر الدهون السطحية' },
        visible_texture: { score: 73, level: 'good', label: 'ملمس البشرة الظاهر' },
        visible_pigmentation_variation: { score: 60, level: 'moderate', label: 'تفاوت لون البشرة الظاهر' },
        visible_pore_appearance: { score: 47, level: 'moderate', label: 'مظهر المسام' }
    };

    const observations = result?.observations || [
        'تظهر بعض المؤشرات البصرية التي قد تشير إلى الحاجة لمزيد من العناية بالترطيب وتوحيد مظهر البشرة.',
        'مظهر توازن الزيوت الظاهرة يميل إلى النمط المختلط بفرط ترطيب في منطقة T-Zone.'
    ];

    const disclaimer = result?.medical_disclaimer || 'هذا التحليل توعوي وبصري فقط، ولا يُعد تشخيصًا طبيًا أو بديلاً عن فحص الطبيب المختص.';

    return (
        <div className="space-y-8 dir-rtl text-right">
            {/* Report Header Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xl relative overflow-hidden space-y-6">
                <div
                    className="absolute top-0 right-0 left-0 h-2.5"
                    style={{ background: `linear-gradient(90deg, ${primaryColor}, #8b5cf6)` }}
                />

                <div className="flex flex-col md:flex-row items-center gap-6">
                    {/* User Photo Preview & Score Overlay */}
                    <div className="relative shrink-0">
                        {previewUrl ? (
                            <img
                                src={previewUrl}
                                alt="Face Analysis"
                                className="w-28 h-28 md:w-32 md:h-32 rounded-3xl object-cover border-4 border-white shadow-lg ring-1 ring-slate-200"
                            />
                        ) : (
                            <img
                                src="/images/skin_face_scan_guide.jpg"
                                alt="Face Scan Guide"
                                className="w-28 h-28 md:w-32 md:h-32 rounded-3xl object-cover border-4 border-white shadow-lg ring-1 ring-slate-200"
                            />
                        )}
                        <span className="absolute -bottom-2 -left-2 bg-pink-500 text-white rounded-full px-2.5 py-1 text-xs font-black shadow-md">
                            {overallScore} / 100
                        </span>
                    </div>

                    <div className="text-center md:text-right flex-grow space-y-1">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-1">
                            <span className="inline-block px-3 py-1 rounded-full bg-pink-50 text-pink-700 text-xs font-black border border-pink-100">
                                نتيجة تحليل بشرتك 🧴
                            </span>
                            <span className="inline-block px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-black border border-purple-100">
                                مؤشر بصري عام
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                            تقرير المؤشرات البصرية العامة للبشرة
                        </h2>
                        <p className="text-xs md:text-sm text-slate-500 font-medium">
                            تم استخراج القراءة التالية بناءً على التحليل البصري الهيكلي بالذكاء الاصطناعي لـ <strong>{clinic?.name || 'العيادة'}</strong>.
                        </p>
                    </div>
                </div>

                {/* Observations Card */}
                <div className="bg-pink-50/50 rounded-2xl p-4.5 border border-pink-100 space-y-2">
                    <h4 className="font-black text-slate-900 text-xs md:text-sm flex items-center gap-2">
                        <span>✨ الملاحظات البصرية الظاهرة:</span>
                    </h4>
                    <ul className="space-y-1 text-xs md:text-sm text-slate-700 font-medium list-disc list-inside leading-relaxed">
                        {observations.map((obs, idx) => (
                            <li key={idx}>{obs}</li>
                        ))}
                    </ul>
                </div>

                {/* Non-Medical Disclaimer Alert */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start gap-3">
                    <span className="text-base text-amber-600 shrink-0">⚠️</span>
                    <div>
                        <strong>تنبيه هـام:</strong> {disclaimer}
                    </div>
                </div>
            </div>

            {/* Interactive Skin Map Zone */}
            <SkinMap previewUrl={previewUrl} primaryColor={primaryColor} />

            {/* Visual Indicators Metrics Grid */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xl space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-lg font-black text-slate-900">
                        📊 تفاصيل المؤشرات البصرية الظاهرة
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                        مقياس مظهر عناصر البشرة المقاسة بصرية في الصورة.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SkinMetricCard
                        title="الترطيب الظاهر"
                        subtitle="مؤشر السطوع والنعومة البصرية لسطح البشرة."
                        score={dimensions.visible_hydration?.score || 44}
                        icon="💧"
                    />
                    <SkinMetricCard
                        title="مظهر الدهون السطحية"
                        subtitle="مؤشر توازن الزيوت الظاهرة وخاصة في منطقة T-Zone."
                        score={dimensions.visible_oiliness?.score || 76}
                        icon="🧪"
                    />
                    <SkinMetricCard
                        title="ملمس البشرة الظاهر"
                        subtitle="مؤشر استواء السطح وانعكاس الضوء."
                        score={dimensions.visible_texture?.score || 73}
                        icon="✨"
                    />
                    <SkinMetricCard
                        title="تفاوت لون البشرة الظاهر"
                        subtitle="مؤشر التجانس البصري ونضارة السطح."
                        score={dimensions.visible_pigmentation_variation?.score || 60}
                        icon="🎨"
                    />
                    <SkinMetricCard
                        title="مظهر المسام"
                        subtitle="مؤشر وضوح المسام السطحية."
                        score={dimensions.visible_pore_appearance?.score || 47}
                        icon="🔍"
                    />
                    <SkinMetricCard
                        title="مظهر البشرة العام"
                        subtitle="مؤشر التناسق والإشراقة الكلية."
                        score={dimensions.surface_appearance?.score || 82}
                        icon="🌸"
                    />
                </div>
            </div>

            {/* Care Recommendations */}
            <CareRecommendations careSuggestions={result?.care_suggestions} />

            {/* Suggested Clinic Services */}
            <SuggestedServices
                services={services}
                clinic={clinic}
                onBookService={onBookService}
                primaryColor={primaryColor}
            />

            {/* Final Booking & WhatsApp CTA */}
            <BookingCTA
                onDoctorConsult={onDoctorConsult}
                onWhatsAppClick={onWhatsAppClick}
                primaryColor={primaryColor}
            />
        </div>
    );
}
