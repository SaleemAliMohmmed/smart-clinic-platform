import React from 'react';

// Helper to parse inline bold tags (**text**), prices, and numerical highlights
const parseInlineText = (text) => {
    if (!text) return '';
    
    // Split by ** delimiters
    const parts = text.split(/(\*\*.*?\*\*)/g);
    
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            const inner = part.slice(2, -2);
            
            // Highlight prices or amounts (e.g. 3200 ريال, 900 ريال سعودي)
            if (inner.includes('ريال') || inner.match(/\d+\s*ريال/)) {
                return (
                    <span 
                        key={i} 
                        className="font-black text-emerald-800 bg-emerald-50/90 border border-emerald-200 px-2 py-0.5 rounded-md mx-0.5 inline-flex items-center gap-1 shadow-xs"
                    >
                        <span>🏷️</span>
                        <span>{inner}</span>
                    </span>
                );
            }

            // Highlight durations (e.g. 50 دقيقة, 40 دقيقة)
            if (inner.includes('دقيقة') || inner.includes('ساعة')) {
                return (
                    <span 
                        key={i} 
                        className="font-black text-purple-800 bg-purple-50/90 border border-purple-200 px-2 py-0.5 rounded-md mx-0.5 inline-flex items-center gap-1 shadow-xs"
                    >
                        <span>⏱️</span>
                        <span>{inner}</span>
                    </span>
                );
            }

            // Standard bold text
            return (
                <strong 
                    key={i} 
                    className="font-black text-slate-900 bg-amber-50/80 border border-amber-200/60 px-1.5 py-0.5 rounded-md mx-0.5 text-[12.5px]"
                >
                    {inner}
                </strong>
            );
        }
        return part;
    });
};

// Rich Structured Content Parser for Assistant Messages
const renderStructuredContent = (content) => {
    if (!content) return null;

    const lines = content.split('\n');
    const blocks = [];
    let currentList = [];

    const flushList = (keyPrefix) => {
        if (currentList.length > 0) {
            blocks.push(
                <div key={`list-${keyPrefix}`} className="space-y-2 my-2.5">
                    {currentList.map((itemText, itemIdx) => (
                        <div 
                            key={itemIdx} 
                            className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 flex items-start gap-2.5 shadow-2xs hover:bg-white transition-colors"
                        >
                            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                                ✓
                            </span>
                            <div className="text-xs md:text-sm text-slate-800 leading-relaxed flex-1 font-medium">
                                {parseInlineText(itemText)}
                            </div>
                        </div>
                    ))}
                </div>
            );
            currentList = [];
        }
    };

    lines.forEach((line, idx) => {
        const trimmed = line.trim();

        // Empty line
        if (!trimmed) {
            flushList(idx);
            return;
        }

        // Horizontal Rule (---)
        if (trimmed === '---' || trimmed === '***') {
            flushList(idx);
            blocks.push(
                <hr key={`hr-${idx}`} className="my-3 border-slate-200/80" />
            );
            return;
        }

        // Headers (### Section Title)
        if (trimmed.startsWith('#')) {
            flushList(idx);
            const headerText = trimmed.replace(/^#+\s*/, '');
            blocks.push(
                <div 
                    key={`h-${idx}`} 
                    className="mt-4 mb-2 p-2.5 rounded-xl bg-purple-50/80 border-r-4 border-purple-600 flex items-center justify-between text-right"
                >
                    <h4 className="font-black text-xs md:text-sm text-purple-950 flex items-center gap-2">
                        <span className="text-sm">📌</span>
                        <span>{parseInlineText(headerText)}</span>
                    </h4>
                </div>
            );
            return;
        }

        // List items (* item or - item or 1. item)
        if (trimmed.match(/^(\*|-|\d+\.)\s+/)) {
            const itemText = trimmed.replace(/^(\*|-|\d+\.)\s+/, '');
            currentList.push(itemText);
            return;
        }

        // Standard Paragraph
        flushList(idx);
        blocks.push(
            <p key={`p-${idx}`} className="my-2 text-xs md:text-sm leading-relaxed font-medium text-slate-800 text-right">
                {parseInlineText(trimmed)}
            </p>
        );
    });

    flushList('final');

    return <div className="space-y-1">{blocks}</div>;
};

export default function ChatMessage({ message, doctor, primaryColor }) {
    const isAssistant = message.sender === 'assistant';

    const getCleanDoctorName = (name) => {
        if (!name) return 'الطبيب';
        const cleaned = name.replace(/^(د\.|دكـتور|دكتور|طبيب|الأخصائي|الأخصائية|الاستشاري|الاستشارية)\s*/u, '');
        return `د. ${cleaned}`;
    };

    return (
        <div className={`flex gap-3 my-3.5 ${isAssistant ? 'justify-start' : 'justify-end'} animate-in fade-in duration-200 dir-rtl`}>
            {/* Assistant Avatar */}
            {isAssistant && (
                <div className="relative shrink-0 self-start">
                    <img
                        src={(() => {
                            const raw = doctor?.photo_path || doctor?.image_path;
                            if (!raw) return 'https://images.unsplash.com/photo-1594824813566-88855ce7890b?auto=format&fit=crop&w=400&q=80';
                            return raw.startsWith('http') || raw.startsWith('/') ? raw : `/${raw}`;
                        })()}
                        alt={doctor?.name || 'طبيب'}
                        className="w-9 h-9 rounded-full object-cover border-2 border-slate-200 shadow-sm"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://images.unsplash.com/photo-1594824813566-88855ce7890b?auto=format&fit=crop&w=400&q=80";
                        }}
                    />
                    <span className="absolute -bottom-0.5 -left-0.5 bg-emerald-500 w-2.5 h-2.5 rounded-full border border-white" />
                </div>
            )}

            {/* Message Bubble Container */}
            <div
                className={`max-w-[88%] sm:max-w-[82%] px-4 py-3.5 rounded-2xl text-xs md:text-sm leading-relaxed text-right shadow-sm ${
                    isAssistant
                        ? 'bg-white border border-slate-200/90 text-slate-800 rounded-tr-none'
                        : 'text-white rounded-tl-none font-semibold shadow-md'
                }`}
                style={{
                    backgroundColor: isAssistant ? '#ffffff' : (primaryColor || '#be185d'),
                }}
            >
                {isAssistant ? (
                    <div>
                        {/* Assistant Header Tag */}
                        <div className="flex items-center gap-1.5 text-[10.5px] font-black text-amber-700 mb-2.5 border-b border-slate-100 pb-1.5">
                            <span>المساعد الافتراضي لـ {getCleanDoctorName(doctor?.name)}</span>
                            <svg className="w-3.5 h-3.5 text-emerald-500 fill-current" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>

                        {/* Structured Parsed Content */}
                        {renderStructuredContent(message.message_content)}
                    </div>
                ) : (
                    <div className="whitespace-pre-wrap">{message.message_content}</div>
                )}
            </div>

            {/* User Avatar */}
            {!isAssistant && (
                <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 shrink-0 self-start shadow-xs font-bold text-xs">
                    👤
                </div>
            )}
        </div>
    );
}
