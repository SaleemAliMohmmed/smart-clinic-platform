import React from 'react';

export default function CareRecommendations({ careSuggestions = [] }) {
    const defaultSuggestions = [
        {
            title: 'تعزيز الترطيب اليومي',
            description: 'استخدام سيروم حمض الهيالورونيك ومرطب خفيف غني بالنضارة صباحاً ومساءً.'
        },
        {
            title: 'الاهتمام بتوحيد مظهر البشرة',
            description: 'استعمال مقشر لطيف بحمض الجليكوليك أو النياسيناميد لتعزيز الإشراقة.'
        },
        {
            title: 'العناية بمظهر المسام',
            description: 'التنظيف المزدوج اليومي لتقليل تجمع الدهون السطحية المسببة للمسام الظاهرة.'
        }
    ];

    const suggestions = careSuggestions.length > 0 ? careSuggestions : defaultSuggestions;

    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xl text-right space-y-4">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <span>💡 أولويات العناية ببشرتك (توصيات عامة)</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                خطوات عناية تجميلية منزلية مقترحة بناءً على المؤشرات البصرية الظاهرة لتعزيز نضارة وإشراقة بشرتك.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {suggestions.map((item, idx) => (
                    <div
                        key={idx}
                        className="p-4 rounded-2xl bg-pink-50/40 border border-pink-100 space-y-2 text-right hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-center gap-2 text-pink-600 font-black text-sm">
                            <span className="w-6 h-6 rounded-full bg-pink-100 flex items-center justify-center text-xs">
                                {idx + 1}
                            </span>
                            <h4>{item.title}</h4>
                        </div>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">
                            {item.description}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}
