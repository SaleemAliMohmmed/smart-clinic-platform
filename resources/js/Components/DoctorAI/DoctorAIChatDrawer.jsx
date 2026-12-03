import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ChatMessage from './ChatMessage';
import QuickQuestions from './QuickQuestions';
import ConversionCTA from './ConversionCTA';

export default function DoctorAIChatDrawer({ doctor, isOpen, onClose }) {
    if (!isOpen || !doctor) return null;

    const primaryColor = doctor.clinic?.primary_color || '#be185d';
    const secondaryColor = doctor.clinic?.secondary_color || '#d97706';

    const [sessionToken, setSessionToken] = useState(null);
    const [messages, setMessages] = useState([]);
    const [quickQuestions, setQuickQuestions] = useState([]);
    const [inputMsg, setInputMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [showCta, setShowCta] = useState(false);

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Initialize Doctor Chat Session
    useEffect(() => {
        if (doctor?.id || doctor?.clinic_id || doctor?.clinic?.id) {
            setLoading(true);
            axios.post('/api/doctor-ai/sessions', {
                doctor_id: doctor.id,
                clinic_id: doctor.clinic_id || doctor.clinic?.id
            })
            .then(res => {
                if (res.data.success) {
                    setSessionToken(res.data.session_token);
                    setMessages(res.data.messages || []);
                    setQuickQuestions(res.data.quick_questions || []);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed starting doctor AI session:", err);
                setLoading(false);
            });
        }
    }, [doctor?.id, doctor?.clinic_id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages, loading]);

    const handleSendMessage = (textToSend) => {
        const text = textToSend || inputMsg;
        if (!text.trim() || !sessionToken || loading) return;

        const userMsgObj = { sender: 'user', message_content: text };
        setMessages(prev => [...prev, userMsgObj]);
        if (!textToSend) setInputMsg('');
        setLoading(true);

        axios.post('/api/doctor-ai/messages', {
            session_token: sessionToken,
            message_content: text
        })
        .then(res => {
            if (res.data.success) {
                const assistantMsgObj = { sender: 'assistant', message_content: res.data.reply };
                setMessages(prev => [...prev, assistantMsgObj]);
                if (res.data.show_cta) {
                    setShowCta(true);
                }
            }
            setLoading(false);
        })
        .catch(err => {
            console.error("Message send error:", err);
            setLoading(false);
        });
    };

    const handleCTAClick = (ctaType) => {
        if (!sessionToken) return;
        axios.post('/api/doctor-ai/track-lead', {
            session_token: sessionToken,
            cta_type: ctaType
        })
        .then(res => {
            if (res.data.success) {
                if (ctaType === 'whatsapp' && res.data.whatsapp_url) {
                    window.open(res.data.whatsapp_url, '_blank');
                } else if (ctaType === 'booking') {
                    window.location.href = res.data.booking_url || '/booking';
                }
            }
        })
        .catch(err => console.error("CTA track error:", err));
    };

    return (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Side Drawer on Desktop / Bottom Sheet on Mobile */}
            <div className="relative w-full max-w-lg bg-slate-50 h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left sm:slide-in-from-right duration-300 dir-rtl">
                
                {/* Header */}
                <div 
                    className="p-4 md:p-5 border-b border-slate-200/60 flex items-center justify-between text-white shadow-md shrink-0"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                >
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <img
                                src={(() => {
                                    const raw = doctor.photo_path || doctor.image_path;
                                    if (!raw) return 'https://images.unsplash.com/photo-1594824813566-88855ce7890b?auto=format&fit=crop&w=400&q=80';
                                    return raw.startsWith('http') || raw.startsWith('/') ? raw : `/${raw}`;
                                })()}
                                alt={doctor.name}
                                className="w-12 h-12 rounded-xl object-cover border-2 border-white/40 shadow-sm"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://images.unsplash.com/photo-1594824813566-88855ce7890b?auto=format&fit=crop&w=400&q=80";
                                }}
                            />
                            <span className="absolute -bottom-1 -left-1 bg-emerald-500 w-3.5 h-3.5 rounded-full border-2 border-white" title="متصل الآن" />
                        </div>
                        <div className="text-right">
                            <div className="flex items-center gap-1.5">
                                <h3 className="font-black text-sm md:text-base text-white">
                                    {(() => {
                                        if (!doctor.name) return 'الطبيب';
                                        const cleaned = doctor.name.replace(/^(د\.|دكـتور|دكتور|طبيب|الأخصائي|الأخصائية|الاستشاري|الاستشارية)\s*/u, '');
                                        return `د. ${cleaned}`;
                                    })()}
                                </h3>
                                <svg className="w-4 h-4 text-emerald-300 fill-current" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <p className="text-[11px] text-white/90 font-medium">{doctor.title}</p>
                            <div className="mt-1 flex items-center gap-1 text-[10.5px] font-black text-cyan-100 bg-white/20 px-2.5 py-0.5 rounded-full w-fit border border-white/25 shadow-inner">
                                <span>🏥</span>
                                <span>{doctor.clinic?.name || 'مركز بلوم لصحة المرأة'}</span>
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                        <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>

                {/* Sub-header Banner */}
                <div className="bg-white px-4 py-2 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500 shrink-0">
                    <span className="flex items-center gap-1 font-bold text-amber-600">
                        <svg className="w-3.5 h-3.5 fill-current text-amber-500" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        مساعد {doctor.clinic?.name || 'مركز بلوم لصحة المرأة'} المعتمد
                    </span>
                    <span className="text-[10.5px] font-bold text-slate-600">
                        {(doctor.clinic?.clinic_type || '').includes('women') || (doctor.clinic?.name || '').includes('مرأة') || (doctor.clinic?.name || '').includes('حمل')
                            ? 'استشارات النساء والتوليد والعقم 💬' 
                            : 'استشارات قبل الحجز 💬'}
                    </span>
                </div>

                {/* Messages Body */}
                <div className="flex-1 p-4 overflow-y-auto space-y-2">
                    {messages.map((msg, index) => (
                        <ChatMessage 
                            key={index} 
                            message={msg} 
                            doctor={doctor} 
                            primaryColor={primaryColor} 
                        />
                    ))}

                    {/* Quick Questions options */}
                    {messages.length <= 2 && (
                        <QuickQuestions
                            questions={quickQuestions}
                            onSelectQuestion={(qText) => handleSendMessage(qText)}
                            disabled={loading}
                        />
                    )}

                    {/* Conversion CTA */}
                    {showCta && (
                        <ConversionCTA
                            doctor={doctor}
                            onWhatsAppClick={() => handleCTAClick('whatsapp')}
                            onBookingClick={() => handleCTAClick('booking')}
                            primaryColor={primaryColor}
                            secondaryColor={secondaryColor}
                        />
                    )}

                    {/* Typing Animation Indicator */}
                    {loading && (
                        <div className="flex items-center gap-2 text-slate-400 text-xs py-2 px-3 bg-white rounded-xl border border-slate-100 w-max shadow-sm animate-pulse">
                            <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" />
                            <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce delay-100" />
                            <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce delay-200" />
                            <span className="mr-1">مساعد د. {doctor.name} يكتب الآن...</span>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Footer */}
                <div className="p-3 md:p-4 bg-white border-t border-slate-200/80 shrink-0">
                    <form 
                        onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                        className="flex items-center gap-2"
                    >
                        <input
                            type="text"
                            value={inputMsg}
                            onChange={(e) => setInputMsg(e.target.value)}
                            placeholder={`اسألي د. ${doctor.name} عن الخدمات، الأسعار، أو مدة الجلسة...`}
                            disabled={loading}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white transition-all text-right placeholder:text-slate-400"
                        />

                        <button
                            type="submit"
                            disabled={!inputMsg.trim() || loading}
                            className="p-3 rounded-xl text-white shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:pointer-events-none shrink-0"
                            style={{
                                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
                            }}
                        >
                            <svg className="w-4 h-4 text-white rotate-180 fill-current" viewBox="0 0 20 20">
                                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                            </svg>
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
}
