import React from 'react';

export default function RecommendationCard({ recommendation, rank, onSelectService }) {
    return (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-right dir-rtl flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between mb-2">
                    <span className="w-7 h-7 rounded-full bg-cyan-50 border border-cyan-100 flex items-center justify-center text-xs font-black text-cyan-700 dir-ltr">
                        #{rank}
                    </span>
                    <span className="text-2xl">{recommendation.icon || '✨'}</span>
                </div>

                <h4 className="text-base font-black text-slate-900 mb-1">
                    من الخيارات التي يمكنك مناقشتها مع الطبيب: {recommendation.title}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed font-medium mt-2 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
                    {recommendation.reason}
                </p>
            </div>

            <button
                type="button"
                onClick={() => onSelectService(recommendation.title)}
                className="mt-4 w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-cyan-600 text-slate-700 hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
            >
                <span>طلب استشارة لهذه الخدمة ←</span>
            </button>
        </div>
    );
}
