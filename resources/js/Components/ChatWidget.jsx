import React, { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';

export default function ChatWidget() {
    const { clinic } = usePage().props;
    const [isOpen, setIsOpen] = useState(false);
    const [session, setSession] = useState(null);
    const [messages, setMessages] = useState([]);
    
    // Step configuration: 'start', 'intake', 'chat', 'report'
    const [step, setStep] = useState('start');

    // Intake Form fields
    const [complaint, setComplaint] = useState('');
    const [description, setDescription] = useState('');

    // Expert Questions flow
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    const [pdfUrl, setPdfUrl] = useState('');
    const [showQuickFollowUp, setShowQuickFollowUp] = useState(false);

    // Form state
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [consultationType, setConsultationType] = useState('quick');
    const [termsAccepted, setTermsAccepted] = useState(false);
    
    // UI state
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [inputMessage, setInputMessage] = useState('');
    const [showTermsPopup, setShowTermsPopup] = useState(false);
    const [isFocused, setIsFocused] = useState({ name: false, phone: false, textInput: false, complaintInput: false, descInput: false });

    const messagesEndRef = useRef(null);

    // Fallback defaults
    const clinicName = clinic?.name || 'العيادة';
    const primaryColor = clinic?.primary_color || '#6c4d9c';
    const secondaryColor = clinic?.secondary_color || '#dca72a';
    const termsText = clinic?.terms_conditions_text || 'الشروط والأحكام العامة للعيادة والخصوصية الطبية.';

    // Helper to convert hex to RGBA for smooth opacity variables
    const hexToRgba = (hex, alpha) => {
        if (!hex) return `rgba(108, 77, 156, ${alpha})`;
        const cleanHex = hex.replace('#', '');
        if (cleanHex.length === 3) {
            const r = parseInt(cleanHex.substring(0, 1).repeat(2), 16);
            const g = parseInt(cleanHex.substring(1, 2).repeat(2), 16);
            const b = parseInt(cleanHex.substring(2, 3).repeat(2), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
        const r = parseInt(cleanHex.substring(0, 2), 16);
        const g = parseInt(cleanHex.substring(2, 4), 16);
        const b = parseInt(cleanHex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    // Scroll to bottom on new messages
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isTyping]);

    // Validation for phone
    const validatePhone = (num) => {
        const regex = /^(05|5)[0-9]{8}$/;
        return regex.test(num);
    };

    // Handle initial session start
    const handleStartSession = async (e) => {
        e.preventDefault();
        setErrors({});

        // Frontend validation
        const newErrors = {};
        if (!name.trim()) newErrors.name = 'الاسم مطلوب.';
        if (!phone) {
            newErrors.phone = 'رقم الهاتف مطلوب.';
        } else if (!validatePhone(phone)) {
            newErrors.phone = 'صيغة رقم الجوال غير صحيحة (يجب أن يبدأ بـ 05 أو 5 ويتكون من 9-10 أرقام).';
        }
        if (!termsAccepted) newErrors.terms = 'يجب الموافقة على الشروط والأحكام.';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await axios.post(`/${clinic.slug}/chat/start`, {
                name: name,
                phone: phone,
                consultation_type: consultationType,
                terms_accepted: termsAccepted
            });

            const data = response.data;
            setSession(data);

            if (consultationType === 'quick') {
                setStep('chat');
                setMessages([
                    { sender: 'assistant', message_content: `مرحباً بك يا ${data.customer_name}. لقد اخترت استشارة سريعة وموجزة. كيف يمكنني مساعدتك اليوم؟` }
                ]);
            } else {
                setStep('intake');
            }
        } catch (error) {
            if (error.response && error.response.status === 422) {
                setErrors(error.response.data.errors);
            } else {
                setErrors({ global: 'حدث خطأ أثناء بدء الجلسة، يرجى المحاولة لاحقاً.' });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle Intake Form submission
    const handleStartExpertSession = async (e) => {
        e.preventDefault();
        setErrors({});

        if (!complaint.trim()) {
            setErrors({ complaint: 'يرجى اختيار أو تحديد الشكوى الطبية الرئيسية.' });
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await axios.post(`/${clinic.slug}/chat/expert/start`, {
                chat_session_id: session.chat_session_id,
                complaint: complaint,
                description: description
            });

            const data = response.data;
            setQuestions(data.questions);
            setCurrentQuestionIndex(0);

            // Initialize messages with the first question
            setMessages([
                { sender: 'assistant', message_content: data.questions[0] }
            ]);
            setStep('chat');
        } catch (error) {
            setErrors({ global: 'حدث خطأ أثناء تحميل الاستشارة الخبيرة، يرجى المحاولة لاحقاً.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle sending message
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim() || isTyping) return;

        const userMsg = inputMessage;
        setInputMessage('');

        // Append user message immediately
        setMessages(prev => [...prev, { sender: 'user', message_content: userMsg }]);
        setIsTyping(true);

        try {
            if (consultationType === 'smart') {
                // Expert consultation Q&A flow
                const nextIndex = currentQuestionIndex + 1;
                
                if (nextIndex < questions.length) {
                    const nextQ = questions[nextIndex];
                    
                    // Save user response and queue next question on server
                    await axios.post(`/${clinic.slug}/chat/send`, {
                        chat_session_id: session.chat_session_id,
                        message: userMsg,
                        next_question: nextQ
                    });

                    // Append next question after a brief delay for natural typing feel
                    setTimeout(() => {
                        setMessages(prev => [...prev, { sender: 'assistant', message_content: nextQ }]);
                        setCurrentQuestionIndex(nextIndex);
                        setIsTyping(false);
                    }, 800);
                } else {
                    // This was the 10th and final answer! Save it.
                    await axios.post(`/${clinic.slug}/chat/send`, {
                        chat_session_id: session.chat_session_id,
                        message: userMsg
                    });

                    // Go to report generation screen
                    setStep('report');
                    setIsGeneratingReport(true);
                    
                    try {
                        const reportResponse = await axios.post(`/${clinic.slug}/chat/expert/report`, {
                            chat_session_id: session.chat_session_id
                        });
                        setPdfUrl(reportResponse.data.pdf_url);
                    } catch (err) {
                        setErrors({ global: 'فشل توليد التقرير الطبي، يرجى التواصل مع إدارة العيادة.' });
                    } finally {
                        setIsGeneratingReport(false);
                        setIsTyping(false);
                    }
                }
            } else {
                // Rapid free-text flow
                const response = await axios.post(`/${clinic.slug}/chat/send`, {
                    chat_session_id: session.chat_session_id,
                    message: userMsg
                });

                setMessages(prev => [...prev, { sender: 'assistant', message_content: response.data.reply }]);
                setIsTyping(false);
            }
        } catch (error) {
            setMessages(prev => [...prev, { sender: 'assistant', message_content: 'عذراً، حدث خطأ في الاتصال بالخادم. يرجى إعادة إرسال رسالتك.' }]);
            setIsTyping(false);
        }
    };

    // Click handler for Quick option
    const handleQuickOptionClick = async (option) => {
        if (isTyping) return;

        setMessages(prev => [...prev, { sender: 'user', message_content: option.text }]);
        setIsTyping(true);
        setShowQuickFollowUp(true);

        try {
            const response = await axios.post(`/${clinic.slug}/chat/send`, {
                chat_session_id: session.chat_session_id,
                message: option.query
            });

            setMessages(prev => [...prev, { sender: 'assistant', message_content: response.data.reply }]);
            setIsTyping(false);
        } catch (error) {
            setMessages(prev => [...prev, { sender: 'assistant', message_content: 'عذراً، حدث خطأ في الاتصال بالخادم. يرجى اختيار موضوع آخر.' }]);
            setIsTyping(false);
        }
    };

    // Return back to list of options
    const handleReturnToQuickOptions = () => {
        setShowQuickFollowUp(false);
        setMessages(prev => [...prev, { sender: 'assistant', message_content: 'يرجى اختيار موضوع آخر تود الاستفسار عنه:' }]);
    };

    // Get Quick options list based on clinic type
    const getQuickOptions = () => {
        const isDental = clinic?.clinic_type === 'dental' || clinic?.slug?.includes('dental') || clinic?.name?.includes('أسنان') || clinic?.name?.includes('اسنان');
        const isWomansHealth = clinic?.clinic_type === 'womans_health' || clinic?.slug?.includes('bloom-womens-health') || clinic?.slug?.includes('women') || clinic?.name?.includes('المرأة') || clinic?.name?.includes('نساء');
        const isDerma = clinic?.clinic_type === 'beauty' || clinic?.slug?.includes('derma') || clinic?.name?.includes('جلد') || clinic?.name?.includes('تجميل') || clinic?.name?.includes('بشرة') || clinic?.slug?.includes('lumi');

        if (isDental) {
            return [
                { text: "🦷 علاج ألم وضرس الأسنان الحاد", query: "أعاني من ألم أسنان حاد ومستمر، ما العلاج المؤقت؟" },
                { text: "✨ تنظيف الأسنان وتبييض الليزر", query: "أريد تبييض الأسنان وإزالة الجير، ما الخيارات المتاحة؟" },
                { text: "🦷 زراعة وتركيبات الأسنان الحديثة", query: "ما تفاصيل عملية زراعة الأسنان الفورية وتكلفتها التقريبية؟" },
                { text: "🎨 تقويم الأسنان المعدني والشفاف", query: "ما الفرق بين التقويم الشفاف والتقويم المعدني ومدة كل منهما؟" },
                { text: "🏥 الاستشارة الطبية العامة للأسنان", query: "أريد استشارة فموية عامة وعروض فحص الأسنان." }
            ];
        }
        if (isWomansHealth) {
            return [
                { text: "🥚 تأخر الحمل وتكيسات المبايض", query: "أعاني من تأخر الحمل وأريد معرفة أسباب تكيس المبايض وعلاجه." },
                { text: "🤰 جدول متابعة الحمل وصحة الجنين", query: "ما هو جدول متابعة الحمل والتحاليل الدورية المطلوبة لكل شهر؟" },
                { text: "🩸 آلام واضطرابات الدورة الشهرية", query: "عندي اضطرابات وآلام حادة في الدورة الشهرية، كيف يمكنني علاجها؟" },
                { text: "🔬 بروتوكول الحقن المجهري (IVF)", query: "ما هي خطوات وتكلفة بروتوكول الحقن المجهري وتلقيح الأنابيب؟" },
                { text: "🩺 الاستشارة الطبية النسائية العامة", query: "أريد حجز استشارة نسائية عامة ومتابعة دورية." }
            ];
        }
        if (isDerma) {
            return [
                { text: "🧴 علاج حب الشباب وآثار الندوب", query: "عندي حب شباب وآثار حبوب وبثور، ما هي أفضل خطة علاجية؟" },
                { text: "❄️ إزالة الشعر بالليزر وأجهزة ديكا", query: "ما هي تفاصيل جلسات ليزر إزالة الشعر ونوع جهاز التبريد؟" },
                { text: "💇 تساقط وفراغات شعر الرأس", query: "عندي تساقط شعر فراغات بالرأس، ما فاعلية البلازما والميزوثيرابي؟" },
                { text: "✨ علاجات نضارة وتقشير البشرة", query: "أريد استعادة نضارة البشرة، ما الفرق بين الفيلر والبوتوكس وجلسات النضارة؟" },
                { text: "👁️ الهالات السوداء وتعب العين", query: "كيف يمكنني علاج الهالات السوداء والانتفاخات تحت العين? " }
            ];
        }
        return [
            { text: "🩺 استشارة طبية وصحية عامة", query: "أريد استشارة صحية عامة لتشخيص أعراضي." },
            { text: "📋 الفحص الطبي الدوري الشامل", query: "ما هي الباقات المتوفرة للفحص الشامل والتحاليل الطبية؟" },
            { text: "📅 كيفية حجز المواعيد والعروض الحالية", query: "أريد حجز موعد مع الطبيب والاستفسار عن العروض المتاحة." }
        ];
    };

    // Get Intake templates depending on clinic specialty
    const getIntakeTemplates = () => {
        const isDental = clinic?.clinic_type === 'dental' || clinic?.slug?.includes('dental') || clinic?.name?.includes('أسنان');
        const isWomansHealth = clinic?.clinic_type === 'womans_health' || clinic?.slug?.includes('bloom-womens-health') || clinic?.name?.includes('المرأة') || clinic?.name?.includes('نساء');
        const isBeauty = clinic?.clinic_type === 'beauty' || clinic?.slug?.includes('derma') || clinic?.name?.includes('جلد') || clinic?.name?.includes('تجميل') || clinic?.name?.includes('بشرة') || clinic?.slug?.includes('lumi');
        
        if (isWomansHealth) {
            return [
                "أشعر بآلام أسفل البطن مرافقة للدورة الشهرية بشكل حاد",
                "أريد الاستفسار عن بروتوكول الحقن المجهري وتفاصيله لعمري الحالي",
                "أريد تنظيم جدول متابعة الحمل وتفاصيل الفحوصات الدورية المطلوبة"
            ];
        }
        if (isDental) {
            return [
                "أشعر بألم شديد وحاد في الضرس الخلفي عند تناول الحلويات أو البارد",
                "أريد حجز موعد لتنظيف الأسنان وإزالة الجير وتبييض الليزر",
                "أريد استشارة طبية متخصصة حول زراعة أو تركيبات الأسنان الأمامية"
            ];
        }
        if (isBeauty) {
            return [
                "أعاني من حب الشباب النشط وأريد التخلص من الآثار والندبات",
                "أريد معرفة عروض ليزر إزالة الشعر ونوع الأجهزة المتوفرة بالعيادة",
                "أريد استشارة لحقن البوتوكس للتجاعيد التعبيرية في الجبهة وحول العين",
                "أعاني من تساقط شعر شديد وأريد معرفة فاعلية البلازما والميزوثيرابي"
            ];
        }
        return [
            "أشعر بأعراض عامة وأريد توجيهي للتخصص الطبي الأنسب",
            "أريد المتابعة الدورية للفحوصات الطبية العامة المتاحة بالمجمع"
        ];
    };

    // Get default complaints based on clinic type
    const getComplaints = () => {
        const isDental = clinic?.clinic_type === 'dental' || clinic?.slug?.includes('dental') || clinic?.name?.includes('أسنان');
        const isWomansHealth = clinic?.clinic_type === 'womans_health' || clinic?.slug?.includes('bloom-womens-health') || clinic?.name?.includes('المرأة') || clinic?.name?.includes('نساء');
        const isBeauty = clinic?.clinic_type === 'beauty' || clinic?.slug?.includes('derma') || clinic?.name?.includes('جلد') || clinic?.name?.includes('تجميل') || clinic?.name?.includes('بشرة') || clinic?.slug?.includes('lumi');
        
        if (isWomansHealth) {
            return ["آلام الدورة الشهرية", "تأخر الحمل والإنجاب", "متابعة الحمل والولادة", "استشارة نسائية عامة", "تجميل نسائي"];
        }
        if (isDental) {
            return ["ألم حاد بالأسنان", "تنظيف وتبييض الأسنان", "زراعة وتركيبات الأسنان", "تقويم الأسنان", "استشارة فموية عامة"];
        }
        if (isBeauty) {
            return ["علاج حب الشباب وآثاره", "إزالة الشعر بالليزر", "فيلر وبوتوكس وكونتور", "تساقط ومشاكل الشعر", "نضارة وتفتيح البشرة", "استشارة جلدية تجميلية"];
        }
        return ["استشارة صحية عامة", "أعراض عارضة", "متابعة علاج سابق", "حجز فحص دوري"];
    };

    return (
        <div className="font-sans text-right" dir="rtl">
            {/* Floating circular button with pulsing breath wave */}
            <div className="fixed bottom-6 right-6 z-50 flex items-center justify-center">
                <div 
                    className="absolute inset-0 rounded-full animate-ping opacity-60" 
                    style={{ backgroundColor: primaryColor, animationDuration: '2s' }} 
                />
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="relative z-10 w-14 h-14 rounded-full text-white shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer hover:shadow-primary/30"
                    style={{ backgroundColor: primaryColor }}
                    title="المساعد الطبي الذكي"
                >
                    {isOpen ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ) : (
                        <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Chat popup window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[540px] max-h-[82vh] bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 fade-in duration-300">
                    
                    {/* Header: Dynamic Gradient matching Identity & Active blinking state */}
                    <div 
                        className="text-white p-5 flex justify-between items-center shadow-lg select-none shrink-0" 
                        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                    >
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-white/20 rounded-2xl flex items-center justify-center text-xl shadow-inner font-bold border border-white/10">
                                🤖
                            </div>
                            <div className="text-right">
                                <h3 className="font-black text-sm tracking-wide leading-tight">المستشار الطبي المساعد</h3>
                                <p className="text-[10px] text-white/80 font-bold mt-0.5 flex items-center gap-1">
                                    {clinicName}
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                    </span>
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setIsOpen(false)}
                            className="h-8 w-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-white/90 hover:text-white transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-grow overflow-hidden relative flex flex-col bg-slate-50">
                        
                        {/* Step 1: Start Session Form */}
                        {step === 'start' && (
                            <form onSubmit={handleStartSession} className="p-6 space-y-4 overflow-y-auto flex-grow flex flex-col justify-center">
                                <div className="text-center space-y-1 mb-2">
                                    <h4 className="font-black text-slate-800 text-base">استشارة طبية فورية</h4>
                                    <p className="text-xs text-slate-500 font-medium">يرجى تعبئة بياناتك للبدء في استفسارك الطبي</p>
                                </div>

                                {errors.global && (
                                    <div className="p-3 bg-red-50 text-red-600 rounded-2xl text-xs text-center border border-red-100 font-semibold">
                                        {errors.global}
                                    </div>
                                )}

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">الاسم بالكامل</label>
                                    <input 
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        onFocus={() => setIsFocused(prev => ({ ...prev, name: true }))}
                                        onBlur={() => setIsFocused(prev => ({ ...prev, name: false }))}
                                        placeholder="الاسم"
                                        className="w-full px-4 py-2.5 text-sm rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 font-medium text-right"
                                        style={{ 
                                            borderColor: isFocused.name ? primaryColor : '#e2e8f0',
                                            boxShadow: isFocused.name ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                        }}
                                    />
                                    {errors.name && <p className="text-red-500 text-[10px] font-bold">{errors.name[0] || errors.name}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">رقم الجوال (السعودي)</label>
                                    <input 
                                        type="tel"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        onFocus={() => setIsFocused(prev => ({ ...prev, phone: true }))}
                                        onBlur={() => setIsFocused(prev => ({ ...prev, phone: false }))}
                                        placeholder="05xxxxxxxx"
                                        className="w-full px-4 py-2.5 text-sm rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 text-left font-semibold"
                                        dir="ltr"
                                        style={{ 
                                            borderColor: isFocused.phone ? primaryColor : '#e2e8f0',
                                            boxShadow: isFocused.phone ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                        }}
                                    />
                                    {errors.phone && <p className="text-red-500 text-[10px] font-bold">{errors.phone[0] || errors.phone}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">نوع الاستشارة المطلوب</label>
                                    <div className="grid grid-cols-2 gap-3 pt-1">
                                        <label 
                                            className="p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col items-center justify-center text-center bg-white"
                                            style={{
                                                borderColor: consultationType === 'quick' ? primaryColor : '#e2e8f0',
                                                backgroundColor: consultationType === 'quick' ? hexToRgba(primaryColor, 0.05) : '#ffffff',
                                                boxShadow: consultationType === 'quick' ? `0 4px 12px ${hexToRgba(primaryColor, 0.05)}` : 'none'
                                            }}
                                        >
                                            <input 
                                                type="radio" 
                                                name="consultation_type" 
                                                value="quick" 
                                                checked={consultationType === 'quick'}
                                                onChange={() => setConsultationType('quick')}
                                                className="sr-only"
                                            />
                                            <span className="text-xl">⚡</span>
                                            <span className="font-black text-xs mt-1 text-slate-800">استشارة سريعة</span>
                                            <span className="text-[9px] text-slate-500 mt-0.5 font-bold">دردشة طبية موجزة</span>
                                        </label>

                                        <label 
                                            className="p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col items-center justify-center text-center bg-white"
                                            style={{
                                                borderColor: consultationType === 'smart' ? primaryColor : '#e2e8f0',
                                                backgroundColor: consultationType === 'smart' ? hexToRgba(primaryColor, 0.05) : '#ffffff',
                                                boxShadow: consultationType === 'smart' ? `0 4px 12px ${hexToRgba(primaryColor, 0.05)}` : 'none'
                                            }}
                                        >
                                            <input 
                                                type="radio" 
                                                name="consultation_type" 
                                                value="smart" 
                                                checked={consultationType === 'smart'}
                                                onChange={() => setConsultationType('smart')}
                                                className="sr-only"
                                            />
                                            <span className="text-xl">🎓</span>
                                            <span className="font-black text-xs mt-1 text-slate-800">استشارة خبيرة</span>
                                            <span className="text-[9px] text-slate-500 mt-0.5 font-bold">مسار تشخيصي وتقرير PDF</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 pt-2 text-right">
                                    <input 
                                        type="checkbox" 
                                        id="terms_accepted"
                                        checked={termsAccepted}
                                        onChange={(e) => setTermsAccepted(e.target.checked)}
                                        className="mt-1 rounded border-slate-300 text-primary focus:ring-primary h-4.5 w-4.5 cursor-pointer"
                                        style={{ accentColor: primaryColor }}
                                    />
                                    <label htmlFor="terms_accepted" className="text-[11px] text-slate-600 leading-tight font-bold cursor-pointer">
                                        أوافق على{' '}
                                        <button 
                                            type="button" 
                                            onClick={() => setShowTermsPopup(true)}
                                            className="underline font-black hover:opacity-85"
                                            style={{ color: primaryColor }}
                                        >
                                            الشروط والتعهد الطبي
                                        </button>{' '}
                                        الخاص بالاستشارة.
                                    </label>
                                </div>
                                {errors.terms && <p className="text-red-500 text-[10px] font-bold">{errors.terms}</p>}

                                <button
                                    type="submit"
                                    disabled={isSubmitting || !name.trim() || !phone || !termsAccepted}
                                    className="w-full py-3.5 rounded-xl text-white font-black text-xs md:text-sm transition-all shadow-md hover:scale-102 flex items-center justify-center gap-2 mt-2 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
                                    style={{ 
                                        backgroundColor: primaryColor,
                                        boxShadow: `0 4px 14px ${hexToRgba(primaryColor, 0.35)}` 
                                    }}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            جاري التأسيس...
                                        </>
                                    ) : 'بدء الاستشارة الطبية الفورية'}
                                </button>
                            </form>
                        )}

                        {/* Step 2: Intake Form Window (for Expert Consultation only) */}
                        {step === 'intake' && (
                            <form onSubmit={handleStartExpertSession} className="p-6 space-y-4 overflow-y-auto flex-grow flex flex-col justify-center">
                                <div className="text-center space-y-1 mb-2">
                                    <h4 className="font-black text-slate-800 text-base">نموذج الاستقبال الذكي</h4>
                                    <p className="text-xs text-slate-500 font-medium">ساعدنا في فهم حالتك لنتمكن من توجيه الأسئلة بدقة</p>
                                </div>

                                {errors.global && (
                                    <div className="p-3 bg-red-50 text-red-600 rounded-2xl text-xs text-center border border-red-100 font-semibold">
                                        {errors.global}
                                    </div>
                                )}

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">الشكوى الطبية الرئيسية</label>
                                    <select 
                                        required
                                        value={complaint}
                                        onChange={(e) => setComplaint(e.target.value)}
                                        onFocus={() => setIsFocused(prev => ({ ...prev, complaintInput: true }))}
                                        onBlur={() => setIsFocused(prev => ({ ...prev, complaintInput: false }))}
                                        className="w-full px-4 py-2.5 text-sm rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 font-medium text-right bg-white"
                                        style={{ 
                                            borderColor: isFocused.complaintInput ? primaryColor : '#e2e8f0',
                                            boxShadow: isFocused.complaintInput ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                        }}
                                    >
                                        <option value="">-- اختر الشكوى الرئيسية --</option>
                                        {getComplaints().map((comp, idx) => (
                                            <option key={idx} value={comp}>{comp}</option>
                                        ))}
                                    </select>
                                    {errors.complaint && <p className="text-red-500 text-[10px] font-bold">{errors.complaint}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">الوصف المختصر للحالة</label>
                                    <textarea 
                                        rows="3"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        onFocus={() => setIsFocused(prev => ({ ...prev, descInput: true }))}
                                        onBlur={() => setIsFocused(prev => ({ ...prev, descInput: false }))}
                                        placeholder="اكتب وصفاً مختصراً للأعراض التي تشعر بها حالياً..."
                                        className="w-full px-4 py-2.5 text-sm rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 font-medium text-right"
                                        style={{ 
                                            borderColor: isFocused.descInput ? primaryColor : '#e2e8f0',
                                            boxShadow: isFocused.descInput ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                        }}
                                    />
                                    
                                    {/* Guiding Templates */}
                                    <div className="space-y-1">
                                        <span className="text-[9px] font-bold text-slate-400 block">قوالب مساعدة جاهزة (انقر للتعبئة التلقائية):</span>
                                        <div className="flex flex-wrap gap-1.5 pt-1.5 justify-start max-h-[85px] overflow-y-auto">
                                            {getIntakeTemplates().map((tmpl, idx) => (
                                                <button 
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setDescription(tmpl)}
                                                    className="text-[9px] bg-white hover:bg-primary/5 text-slate-600 hover:text-primary px-3 py-1 rounded-full border border-slate-200 hover:border-primary/20 transition-colors text-right font-bold cursor-pointer"
                                                >
                                                    {tmpl}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting || !complaint}
                                    className="w-full py-3.5 rounded-xl text-white font-black text-xs md:text-sm transition-all shadow-md hover:scale-102 flex items-center justify-center gap-2 mt-2 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
                                    style={{ 
                                        backgroundColor: primaryColor,
                                        boxShadow: `0 4px 14px ${hexToRgba(primaryColor, 0.35)}` 
                                    }}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            جاري صياغة الأسئلة الطبية...
                                        </>
                                    ) : 'البدء في طرح الأسئلة التشخيصية'}
                                </button>
                            </form>
                        )}

                        {/* Step 3: Interactive 10-Question Chat Room */}
                        {step === 'chat' && (
                            <div className="flex-grow flex flex-col overflow-hidden h-full">
                                {/* Diagnostic Progress Indicator (Expert only) */}
                                {consultationType === 'smart' && (
                                    <div className="bg-slate-100/90 px-4 py-2 border-b border-slate-200/50 text-[10px] text-slate-600 font-black text-center flex items-center justify-center gap-1.5 select-none shadow-sm shrink-0">
                                        <span className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
                                        <span>خطوة التشخيص المبدئي: السؤال {currentQuestionIndex + 1} من {questions.length || 10}</span>
                                    </div>
                                )}

                                {/* Message List */}
                                <div className="flex-grow overflow-y-auto p-4 space-y-4 flex flex-col">
                                    {messages.map((msg, index) => (
                                        <div 
                                            key={index}
                                            className={`max-w-[80%] rounded-2xl p-4 text-xs md:text-sm font-semibold shadow-sm leading-relaxed ${
                                                msg.sender === 'user'
                                                    ? 'self-end rounded-tr-none text-white'
                                                    : 'self-start rounded-tl-none text-slate-800 border border-slate-100/50'
                                            }`}
                                            style={
                                                msg.sender === 'user' 
                                                    ? { backgroundColor: primaryColor, boxShadow: `0 4px 10px ${hexToRgba(primaryColor, 0.15)}` } 
                                                    : { backgroundColor: hexToRgba(primaryColor, 0.05) }
                                            }
                                        >
                                            <p className="whitespace-pre-wrap">{msg.message_content}</p>
                                        </div>
                                    ))}

                                    {/* Typing Indicator */}
                                    {isTyping && (
                                        <div 
                                            className="self-start rounded-2xl rounded-tl-none text-slate-800 border border-slate-100/50 px-4 py-3.5 shadow-sm flex items-center gap-1.5"
                                            style={{ backgroundColor: hexToRgba(primaryColor, 0.05) }}
                                        >
                                            <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: primaryColor, animationDelay: '0ms' }} />
                                            <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: primaryColor, animationDelay: '150ms' }} />
                                            <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: primaryColor, animationDelay: '300ms' }} />
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Custom quick consultation panel (Choices) */}
                                {consultationType === 'quick' && !isTyping && (
                                    <div className="p-4 border-t border-slate-100 bg-white space-y-3 shrink-0">
                                        {showQuickFollowUp ? (
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={handleReturnToQuickOptions}
                                                    className="flex-grow py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-black text-[11px] transition-all hover:scale-102 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                                >
                                                    🔄 استفسار عن موضوع آخر
                                                </button>
                                                <a
                                                    href={`/${clinic.slug}/contact`}
                                                    className="flex-grow py-3 px-4 rounded-xl text-white font-black text-[11px] transition-all hover:scale-102 flex items-center justify-center gap-2 cursor-pointer shadow-md text-center"
                                                    style={{ backgroundColor: primaryColor }}
                                                >
                                                    📅 حجز موعد طبي
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <span className="text-[10px] font-black text-slate-400 block mb-1">اختر أحد الاستفسارات الطبية السريعة:</span>
                                                <div className="grid grid-cols-1 gap-2 max-h-[160px] overflow-y-auto pr-1">
                                                    {getQuickOptions().map((opt, idx) => (
                                                        <button
                                                            key={idx}
                                                            type="button"
                                                            onClick={() => handleQuickOptionClick(opt)}
                                                            className="w-full text-right p-3 rounded-xl border border-slate-100 hover:border-primary/20 bg-slate-50 hover:bg-primary/5 text-slate-700 font-bold text-[11px] md:text-xs transition-all flex items-center justify-between cursor-pointer"
                                                            style={{ '--tw-border-opacity': '0.1' }}
                                                        >
                                                            <span>{opt.text}</span>
                                                            <span style={{ color: primaryColor }}>←</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Free Text Input Form (Smart Consultation & typing states) */}
                                {(consultationType === 'smart' || isTyping) && (
                                    <form onSubmit={handleSendMessage} className="p-3.5 border-t border-slate-100 bg-white flex gap-2 shrink-0">
                                        <input 
                                            type="text"
                                            required
                                            value={inputMessage}
                                            onChange={(e) => setInputMessage(e.target.value)}
                                            onFocus={() => setIsFocused(prev => ({ ...prev, textInput: true }))}
                                            onBlur={() => setIsFocused(prev => ({ ...prev, textInput: false }))}
                                            placeholder={consultationType === 'smart' ? `اكتب إجابتك على السؤال ${currentQuestionIndex + 1} هنا...` : "جاري صياغة الرد..."}
                                            disabled={isTyping}
                                            className="flex-grow px-4 py-2.5 text-xs md:text-sm rounded-xl border focus:outline-none transition-all duration-300 text-slate-800 disabled:bg-slate-50 font-medium"
                                            style={{ 
                                                borderColor: isFocused.textInput ? primaryColor : '#e2e8f0',
                                                boxShadow: isFocused.textInput ? `0 0 0 3px ${hexToRgba(primaryColor, 0.12)}` : 'none'
                                            }}
                                        />
                                        <button
                                            type="submit"
                                            disabled={!inputMessage.trim() || isTyping}
                                            className="p-3 rounded-xl text-white flex items-center justify-center shrink-0 disabled:bg-slate-100 disabled:text-slate-400 transition-all cursor-pointer hover:scale-105"
                                            style={{ 
                                                backgroundColor: !inputMessage.trim() || isTyping ? '#cbd5e1' : primaryColor,
                                                boxShadow: !inputMessage.trim() || isTyping ? 'none' : `0 4px 10px ${hexToRgba(primaryColor, 0.25)}`
                                            }}
                                        >
                                            <svg className="w-4 h-4 transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                            </svg>
                                        </button>
                                    </form>
                                )}
                            </div>
                        )}

                        {/* Step 4: Report Generation & Download */}
                        {step === 'report' && (
                            <div className="flex-grow flex flex-col justify-center h-full">
                                {isGeneratingReport ? (
                                    /* Loading diagnostic summary */
                                    <div className="p-8 flex flex-col items-center justify-center text-center space-y-4 my-auto h-full">
                                        <div 
                                            className="h-16 w-16 text-white rounded-full flex items-center justify-center text-3xl animate-bounce shadow-md"
                                            style={{ backgroundColor: primaryColor }}
                                        >
                                            🧠
                                        </div>
                                        <h4 className="font-black text-slate-800 text-base">جاري صياغة تقريرك الطبي...</h4>
                                        <p className="text-slate-400 text-[11px] leading-relaxed max-w-xs font-semibold">
                                            يقوم المساعد الذكي الآن بمطابقة إجاباتك العشرة وصياغة ملخص تشخيصي أولي وتوليد ملف التقرير الطبي بصيغة PDF للأطباء. يرجى الانتظار ثوانٍ قليلة.
                                        </p>
                                    </div>
                                ) : (
                                    /* Report Success & CTA Call to Action */
                                    <div className="p-6 flex flex-col items-center justify-center text-center space-y-6 my-auto h-full">
                                        <div 
                                            className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl shadow-sm animate-pulse"
                                        >
                                            📄
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="font-black text-slate-900 text-lg">اكتمل التقرير بنجاح!</h4>
                                            <p className="text-slate-500 text-xs leading-relaxed font-semibold max-w-xs">
                                                لقد تم صياغة التشخيص المبدئي وتوليد ملف التقرير الطبي PDF الذي يحتوي على إجاباتك العشرة وتوجيهات الأطباء لتسهيل فحصك بالعيادة.
                                            </p>
                                        </div>
                                        
                                        <div className="w-full space-y-3">
                                            <a 
                                                href={pdfUrl} 
                                                download 
                                                className="w-full py-3.5 rounded-xl text-white font-black text-xs md:text-sm shadow-md hover:scale-102 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                                style={{ 
                                                    backgroundColor: primaryColor,
                                                    boxShadow: `0 4px 12px ${hexToRgba(primaryColor, 0.25)}`
                                                }}
                                            >
                                                📥 تحميل التقرير الطبي (PDF)
                                            </a>
                                            
                                            <a 
                                                href={`/${clinic.slug}/contact`}
                                                className="w-full py-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-black text-xs md:text-sm hover:bg-slate-50 hover:scale-102 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                            >
                                                📅 حجز موعد استشارة طبي فوري
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Terms Inner Popup Overlay */}
                    {showTermsPopup && (
                        <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs z-30 flex flex-col justify-end">
                            <div className="bg-white rounded-t-3xl p-6 max-h-[85%] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
                                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-3 shrink-0">
                                    <h4 className="font-black text-sm text-slate-900">الشروط والتعهد الطبي</h4>
                                    <button 
                                        type="button"
                                        onClick={() => setShowTermsPopup(false)}
                                        className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                                    >
                                        ✕
                                    </button>
                                </div>
                                <div className="overflow-y-auto text-xs text-slate-600 leading-relaxed text-justify mb-4 font-semibold whitespace-pre-line">
                                    {termsText}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setTermsAccepted(true);
                                        setShowTermsPopup(false);
                                    }}
                                    className="w-full py-3 rounded-xl text-white text-xs font-black transition-colors shadow-sm text-center shrink-0 cursor-pointer"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    موافق وقبول الشروط
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
