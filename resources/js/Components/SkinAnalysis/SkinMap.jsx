import React, { useState } from 'react';

export default function SkinMap({ previewUrl, primaryColor = '#d946ef' }) {
    const [selectedZone, setSelectedZone] = useState('forehead');

    const zones = {
        forehead: {
            title: 'منطقة الجبهة (T-Zone)',
            status: 'توازن بصري جيد 🟢',
            notes: 'يظهر استقرار متوازن في توزيع الزيوت السطحية مع حاجة خفيفة لترطيب منتظم.',
            color: 'bg-emerald-500',
            borderColor: 'border-emerald-200',
            pos: 'top-8 left-1/2 -translate-x-1/2'
        },
        cheeks: {
            title: 'الخدين والوجنتين',
            status: 'يحتاج تعزيز الترطيب 💧',
            notes: 'تظهر مؤشرات جفاف بصري خفيف على السطح الخارجي، يوصى بشراب كافٍ وسيروم ترطيب.',
            color: 'bg-pink-500',
            borderColor: 'border-pink-200',
            pos: 'top-24 right-8'
        },
        nose: {
            title: 'منطقة الأنف والمسام',
            status: 'مظهر مسام متوسط ⚖️',
            notes: 'تركز بؤري خفيف لدهون السطح، يفضل التنظيف المزدوج اليومي.',
            color: 'bg-amber-500',
            borderColor: 'border-amber-200',
            pos: 'top-20 left-1/2 -translate-x-1/2'
        },
        chin: {
            title: 'منطقة الذقن والفك',
            status: 'مظهر متناسق ✨',
            notes: 'تجانس بصري جيد في السطح مع استقرار في تباين اللون الظاهر.',
            color: 'bg-purple-500',
            borderColor: 'border-purple-200',
            pos: 'bottom-8 left-1/2 -translate-x-1/2'
        },
        under_eye: {
            title: 'محيط العين والانتفاخ الظاهر',
            status: 'نضارة طبيعية 👁️',
            notes: 'مظهر بصري مريح، يوصى بالنوم الكافي والعناية الخفيفة بمحيط العين.',
            color: 'bg-sky-500',
            borderColor: 'border-sky-200',
            pos: 'top-16 left-10'
        }
    };

    const currentZoneInfo = zones[selectedZone] || zones.forehead;

    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xl space-y-6 dir-rtl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <span>🗺️ خريطة البشرة التفاعلية (Skin Map)</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                        انقري على أي منطقة في الوجه لمشاهدة الملاحظات البصرية والتوصيات التوضيحية الخاصة بها.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Face Graphic Container with Interactive Marker Dots */}
                <div className="md:col-span-5 relative w-56 h-64 mx-auto rounded-3xl overflow-hidden border-4 border-slate-100 shadow-inner bg-slate-900">
                    <img
                        src={previewUrl}
                        alt="Skin Face Map"
                        className="w-full h-full object-cover opacity-85"
                    />

                    {/* Zone Hotspot Markers */}
                    {Object.entries(zones).map(([key, zone]) => {
                        const isSelected = selectedZone === key;

                        return (
                            <button
                                key={key}
                                onClick={() => setSelectedZone(key)}
                                className={`absolute ${zone.pos} z-10 transition-transform duration-300 ${
                                    isSelected ? 'scale-125 ring-4 ring-white shadow-xl' : 'hover:scale-110 opacity-80'
                                }`}
                            >
                                <span className={`w-4 h-4 rounded-full ${zone.color} block animate-pulse`} />
                            </button>
                        );
                    })}
                </div>

                {/* Selected Zone Card Detail */}
                <div className="md:col-span-7 bg-slate-50 rounded-2xl p-5 border border-slate-200 text-right space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-500 uppercase tracking-wider">المنطقة المحددة:</span>
                        <span className="px-3 py-1 rounded-full text-xs font-black bg-white border border-slate-200 shadow-sm text-slate-800">
                            {currentZoneInfo.status}
                        </span>
                    </div>

                    <h4 className="text-base font-black text-slate-900">
                        {currentZoneInfo.title}
                    </h4>

                    <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed">
                        {currentZoneInfo.notes}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-2">
                        {Object.entries(zones).map(([key, z]) => (
                            <button
                                key={key}
                                onClick={() => setSelectedZone(key)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                    selectedZone === key
                                        ? 'bg-slate-900 text-white shadow-md'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                                {z.title.split(' ')[0]}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
