import React from 'react';

export default function AnswerReviewSection({ incorrectTopics = [] }) {
    if (!incorrectTopics || incorrectTopics.length === 0) return null;

    return (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl text-right dir-rtl space-y-4">
            <div>
                <span className="text-xs font-black text-cyan-700 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-100">
                    مراجعة وتوضيح الإجابات 📚
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">
                    نقاط ومعلومات يفضل مراجعتها
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                    إليك التوضيح العلمي المعتمد للأسئلة التي تود مراجعتها لتعزيز معلوماتك التوعوية.
                </p>
            </div>

            <div className="space-y-3">
                {incorrectTopics.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                        <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[10px] flex items-center justify-center font-mono shrink-0">
                                {idx + 1}
                            </span>
                            <span>{item.question}</span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-medium pt-1">
                            <div className="p-2.5 rounded-xl bg-red-50 text-red-700 border border-red-100">
                                <span className="font-bold block text-[10px] text-red-500 mb-0.5">إجابتك المسجلة:</span>
                                <span>{item.selected}</span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                                <span className="font-bold block text-[10px] text-emerald-600 mb-0.5">الإجابة الصحيحة الموصى بها:</span>
                                <span>{item.correct_answer}</span>
                            </div>
                        </div>

                        {item.explanation && (
                            <div className="mt-2 text-xs text-slate-600 font-medium bg-white p-3 rounded-xl border border-slate-100 leading-relaxed">
                                <strong className="text-cyan-700 block mb-0.5">💡 لماذا؟</strong>
                                <span>{item.explanation}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
