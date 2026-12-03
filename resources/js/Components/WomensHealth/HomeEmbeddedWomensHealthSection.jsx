import React from 'react';
import WomensHealthScore from './WomensHealthScore';

export default function HomeEmbeddedWomensHealthSection({ clinic }) {
    if (!clinic) return null;

    return (
        <section className="py-20 bg-gradient-to-b from-white via-rose-50/20 to-white relative overflow-hidden border-t border-b border-rose-100/60 dir-rtl text-right">
            
            {/* Background ambient light */}
            <div className="absolute top-10 right-10 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none bg-rose-400" />
            <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none bg-amber-400" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
                
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto space-y-3">
                    <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm uppercase tracking-wider bg-rose-50 text-rose-700 border-rose-200">
                        التوعية والعناية الذاتية بصحة المرأة 🌸✨
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
                        اختبري مؤشر الوعي والعناية بصحتكِ في أقل من دقيقة
                    </h2>
                    <p className="text-slate-500 text-sm md:text-base font-medium max-w-2xl mx-auto">
                        تجربة توعوية تفاعلية تساعدكِ على مراجعة بعض العادات الصحية واكتشاف إرشادات العناية الشخصية مجاناً!
                    </p>
                </div>

                {/* Embedded Score Tool */}
                <WomensHealthScore clinic={clinic} />

            </div>
        </section>
    );
}
