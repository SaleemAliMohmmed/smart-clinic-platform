import React from 'react';

export default function SuggestedServices({ services = [], clinic, onBookService, primaryColor = '#d946ef' }) {
    // Filter out any dental services so ONLY skin/beauty/dermatology services are suggested
    const skinBeautyServices = (services || []).filter(svc => {
        const title = (svc.title || svc.name || '').toLowerCase();
        const category = (svc.category || '').toLowerCase();
        const isDental = title.includes('أسنان') || title.includes('اسنان') || 
                         title.includes('ابتسام') || title.includes('فينير') || 
                         title.includes('تبييض') || title.includes('تقويم') || 
                         title.includes('حشوة') || title.includes('زراعة') ||
                         category.includes('أسنان') || category.includes('اسنان');
        return !isDental;
    });

    const fallbackSkinServices = [
        { id: 1, title: 'جلسة تنظيف عميق للبشرة (HydraFacial)', description: 'تنظيف عميق للمسام والتخلص من الشوائب والدهون السطحية مع ترطيب مكثف.', price: '350' },
        { id: 2, title: 'حقن البلازما الذهبية للنضارة (PRP)', description: 'إعادة تحفيز الكولاجين الطبيعي وتغذية ألياف البشرة لإشراقة ومظهر صحي.', price: '550' },
        { id: 3, title: 'جلسة تقشير وتوحيد مظهر البشرة', description: 'جلسة العناية بالتفاوت البصري للبقع والشوائب وتفتيح السطح.', price: '450' }
    ];

    const activeServices = skinBeautyServices.length > 0 ? skinBeautyServices.slice(0, 3) : fallbackSkinServices;

    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xl text-right space-y-4">
            <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <span>🧴 خدمات قد ترغبين في مناقشتها مع مختصة</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    خيارات العناية التجميلية المتاحة في عيادة <strong>{clinic?.name || 'التجميل'}</strong> والتي يمكنك مناقشتها مع الأخصائية لتحديد الأنسب لكِ.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {activeServices.map((svc) => (
                    <div
                        key={svc.id}
                        className="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex flex-col justify-between space-y-4 hover:border-pink-300 hover:shadow-lg transition-all"
                    >
                        <div className="space-y-2">
                            <h4 className="font-black text-slate-900 text-sm md:text-base">
                                {svc.title}
                            </h4>
                            <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-3">
                                {svc.description || 'جلسة تجميلية متكاملة تحت إشراف أخصائيات العيادة.'}
                            </p>
                        </div>

                        <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                            {svc.price && (
                                <span className="text-xs font-black text-pink-600">
                                    {svc.price} ر.س
                                </span>
                            )}
                            <button
                                onClick={() => onBookService(svc.title)}
                                className="px-4 py-2 rounded-xl text-white font-black text-xs shadow-md transition-transform hover:scale-105"
                                style={{ background: primaryColor }}
                            >
                                احجزي الآن ✨
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
