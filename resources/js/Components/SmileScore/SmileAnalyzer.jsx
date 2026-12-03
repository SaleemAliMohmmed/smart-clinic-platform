import React from 'react';

export default function SmileAnalyzer({ previewUrl, primaryColor = '#0891b2' }) {
    return (
        <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-6 border border-slate-100 shadow-xl text-center dir-rtl">
            <h2 className="text-xl font-black text-slate-900 mb-4 flex items-center justify-center gap-2">
                <span>جاري تحليل الابتسامة...</span>
                <span className="w-3 h-3 rounded-full bg-cyan-500 animate-ping" />
            </h2>

            {/* Preview Container with Scanning Beam Animation */}
            <div className="relative w-64 h-64 mx-auto rounded-3xl overflow-hidden border-4 border-slate-100 shadow-inner mb-6 bg-slate-900">
                <img 
                    src={previewUrl} 
                    alt="Smile Preview" 
                    className="w-full h-full object-cover"
                />

                {/* Laser Scanning Line */}
                <div 
                    className="absolute inset-x-0 h-1 shadow-[0_0_15px_#06b6d4] animate-[scan_2s_infinite_ease-in-out]"
                    style={{ background: 'linear-gradient(90deg, transparent, #06b6d4, transparent)' }}
                />

                {/* Face Bounds Grid Overlay */}
                <div className="absolute inset-4 border border-cyan-400/40 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                    <div className="flex justify-between text-[10px] text-cyan-300 font-mono">
                        <span>[CV_FACE_OK]</span>
                        <span>[800x800]</span>
                    </div>
                    <div className="w-24 h-12 mx-auto rounded-xl border border-dashed border-cyan-400/80 bg-cyan-500/10 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-cyan-200">[TEETH_SEGMENT]</span>
                    </div>
                </div>
            </div>

            {/* Progress Steps */}
            <div className="space-y-2 text-xs md:text-sm font-bold text-slate-600">
                <div className="flex items-center justify-center gap-2 text-emerald-600">
                    <svg className="w-4 h-4 fill-emerald-500" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>كشف الوجه والشفاه محقق ✓</span>
                </div>
                <div className="flex items-center justify-center gap-2 text-emerald-600">
                    <svg className="w-4 h-4 fill-emerald-500" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>كشف الأسنان الظاهرة محقق ✓</span>
                </div>
                <div className="flex items-center justify-center gap-2 text-cyan-600 animate-pulse">
                    <span>⚡ جاري قياس المؤشرات البصرية للتناسق واللون...</span>
                </div>
            </div>
        </div>
    );
}
