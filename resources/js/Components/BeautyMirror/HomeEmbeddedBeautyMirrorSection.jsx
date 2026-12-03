import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CameraView from './CameraView';
import FaceTracker from './FaceTracker';
import FaceMeshRenderer from './FaceMeshRenderer';
import BeforeAfterSlider from './BeforeAfterSlider';
import LeadCaptureForm from './LeadCaptureForm';

const hexToRgba = (hex, alpha) => {
    if (!hex) return `rgba(0,0,0,${alpha})`;
    const r = parseInt(hex.slice(1, 3), 16) || 0;
    const g = parseInt(hex.slice(3, 5), 16) || 0;
    const b = parseInt(hex.slice(5, 7), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function HomeEmbeddedBeautyMirrorSection({ clinic }) {
    if (!clinic) return null;

    const primaryColor = clinic?.primary_color || '#be185d';
    const secondaryColor = clinic?.secondary_color || '#d97706';

    const [step, setStep] = useState(0); // 0: intro card, 1: camera, 3: tracking, 4: simulation, 5: lead, 6: success
    const [imageSrc, setImageSrc] = useState(null);
    const [trackingData, setTrackingData] = useState(null);
    const [activeSimulation, setActiveSimulation] = useState('skin_glow');
    const [intensity, setIntensity] = useState(50);
    const [renderedImg, setRenderedImg] = useState(null);
    const [sessionToken, setSessionToken] = useState(null);
    const [leadSubmitting, setLeadSubmitting] = useState(false);
    const [isCompareMode, setIsCompareMode] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    // Initialize Mirror Session
    useEffect(() => {
        if (clinic?.id) {
            axios.post('/api/beauty-mirror/sessions', {
                clinic_id: clinic.id,
                device_info: navigator.userAgent
            })
            .then(res => {
                if (res.data.success) {
                    setSessionToken(res.data.session_token);
                }
            })
            .catch(err => {
                console.error("Session start error:", err);
            });
        }
    }, [clinic?.id]);

    const logMirrorEvent = (eventName, metadata = {}) => {
        if (!sessionToken) return;
        axios.post('/api/beauty-mirror/events', {
            session_token: sessionToken,
            event_name: eventName,
            metadata: metadata
        }).catch(err => console.error("Event logging failed:", err));
    };

    const handleCameraStart = () => {
        setStep(1);
        logMirrorEvent('camera_started');
    };

    const handlePhotoUpload = (dataUrl) => {
        setImageSrc(dataUrl);
        setStep(3);
        logMirrorEvent('photo_uploaded');
    };

    const handleCameraCapture = (dataUrl) => {
        setImageSrc(dataUrl);
        setStep(3);
    };

    const handleTrackingComplete = (data) => {
        setTrackingData(data);
        setStep(4);
        logMirrorEvent('face_detected', {
            width: data.imageWidth,
            height: data.imageHeight
        });
    };

    const handleTrackingError = (errorText) => {
        setErrorMsg(errorText);
        setStep(0);
        logMirrorEvent('face_detection_failed', { error: errorText });
    };

    const handleSimulationSelect = (simType) => {
        setActiveSimulation(simType);
        setIntensity(50);
        logMirrorEvent('simulation_selected', { simulation: simType });
    };

    const handleSliderChange = (e) => {
        const val = parseInt(e.target.value);
        setIntensity(val);
    };

    const handleSliderChangeComplete = () => {
        logMirrorEvent('slider_interaction', {
            simulation: activeSimulation,
            intensity: intensity
        });
    };

    const toggleCompareMode = () => {
        const nextVal = !isCompareMode;
        setIsCompareMode(nextVal);
        if (nextVal) {
            logMirrorEvent('compare_clicked');
        }
    };

    const handleSaveResult = () => {
        if (!renderedImg) return;
        logMirrorEvent('save_clicked');
        
        axios.post('/api/beauty-mirror/save-result', {
            session_token: sessionToken,
            image: renderedImg
        })
        .then(res => {
            if (res.data.success) {
                setStep(5);
            }
        })
        .catch(err => {
            console.error("Save image result error:", err);
            setStep(5);
        });
    };

    const handleLeadSubmit = (formData) => {
        setLeadSubmitting(true);
        logMirrorEvent('lead_form_submitted');

        axios.post('/leads', {
            clinic_id: clinic.id,
            name: formData.name,
            phone: formData.phone,
            email: formData.email,
            interest: activeSimulation,
            simulation_type: activeSimulation,
            source: 'home_beauty_mirror',
            session_id: sessionToken,
            lead_type: 'beauty_mirror',
        })
        .then(res => {
            setLeadSubmitting(false);
            setStep(6);
            logMirrorEvent('lead_submitted_success');
        })
        .catch(err => {
            setLeadSubmitting(false);
            console.error("Lead submit error:", err);
            alert("حدث خطأ، يرجى إعادة إدخال رقم الجوال والمحاولة مجدداً.");
        });
    };

    const handleReset = () => {
        setStep(0);
        setImageSrc(null);
        setTrackingData(null);
        setRenderedImg(null);
        setIsCompareMode(false);
        setErrorMsg(null);
        logMirrorEvent('mirror_reset');
    };

    return (
        <section className="py-20 bg-gradient-to-b from-white via-slate-50 to-white relative overflow-hidden border-t border-b border-slate-100 dir-rtl text-right">
            {/* Background ambient light */}
            <div className="absolute top-10 right-10 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
                 style={{ backgroundColor: primaryColor }} />
            <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
                 style={{ backgroundColor: secondaryColor }} />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
                    <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm uppercase tracking-wider"
                          style={{
                              backgroundColor: hexToRgba(primaryColor, '0.08'),
                              borderColor: hexToRgba(primaryColor, '0.20'),
                              color: primaryColor
                          }}>
                        الفكرة التسويقية الفعالة بالذكاء الاصطناعي 🪞✨
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
                        مرآة الجمال الذكية: ارفعي صورتكِ وجربي الإجراء التجميلي فوراً
                    </h2>
                    <p className="text-slate-500 text-sm md:text-base font-medium max-w-2xl mx-auto">
                        التقطي صورة أو قومي برفع صورتك الشخصية لتطبيق محاكاة بصرية لمجموعات الفيلر والكونتور ونضارة البشرة قبل الحجز!
                    </p>
                </div>

                {/* Quality Check Error Banner */}
                {errorMsg && (
                    <div className="mb-6 max-w-2xl mx-auto p-4 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-between text-right animate-in fade-in duration-300">
                        <span className="text-red-700 text-xs font-bold leading-relaxed flex-grow">{errorMsg}</span>
                        <button onClick={() => setErrorMsg(null)} className="text-red-500 hover:text-red-700 text-xs font-black p-1">✕</button>
                    </div>
                )}

                {/* Step 0: Upload / Camera Card */}
                {step === 0 && (
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 p-8 md:p-12 text-center flex flex-col items-center space-y-6 max-w-3xl mx-auto">
                        
                        <div className="relative">
                            <div className="w-24 h-24 rounded-full flex items-center justify-center shadow-inner border border-purple-100 bg-gradient-to-br from-amber-50 via-purple-50 to-pink-50 p-5">
                                <svg className="w-12 h-12 transition-transform duration-300 hover:scale-110" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 2A7 7 0 0 0 5 9C5 12.38 7.4 15.2 10.6 15.85V19.5H8.5A1.5 1.5 0 0 0 8.5 22.5H15.5A1.5 1.5 0 0 0 15.5 19.5H13.4V15.85C16.6 15.2 19 12.38 19 9A7 7 0 0 0 12 2ZM12 14A5 5 0 1 1 17 9A5 5 0 0 1 12 14Z" fill="url(#beautyMirrorGrad)"/>
                                    <path d="M10 6A3 3 0 0 1 13 9" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round"/>
                                    <defs>
                                        <linearGradient id="beautyMirrorGrad" x1="5" y1="2" x2="19" y2="22.5" gradientUnits="userSpaceOnUse">
                                            <stop stopColor={primaryColor}/>
                                            <stop offset="1" stopColor={secondaryColor}/>
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                            <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md animate-pulse">
                                مباشر ✨
                            </span>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-xl md:text-2xl font-black text-slate-900">
                                ارفعي صورتكِ الآن وشاهدي مظهركِ التجميلي المثالي
                            </h3>
                            <p className="text-slate-500 text-xs md:text-sm max-w-lg mx-auto leading-relaxed font-medium">
                                اختاري صورتكِ الشخصية أو شغلي الكاميرا الأمامية، وسيقوم المحاكي التفاعلي بتحديد الشفاه والخدود والبشرة بدقة فائقة.
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-md pt-2">
                            <label className="flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-white font-black text-xs md:text-sm hover:scale-105 transition-all shadow-xl cursor-pointer"
                                   style={{ 
                                       background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                       boxShadow: `0 8px 24px ${hexToRgba(primaryColor, '0.35')}`
                                   }}>
                                <svg className="w-5 h-5 text-white fill-current" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                                </svg>
                                <span>📁 رفع صورة من جهازكِ</span>
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (re) => handlePhotoUpload(re.target.result);
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                            </label>

                            <button
                                onClick={handleCameraStart}
                                className="flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs md:text-sm hover:scale-105 transition-all border border-slate-700 shadow-md"
                            >
                                <svg className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                                </svg>
                                <span>📷 تشغيل الكاميرا المباشرة</span>
                            </button>
                        </div>

                        {/* Feature Badges */}
                        <div className="flex flex-wrap justify-center gap-3 pt-3">
                            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                                ✓ محاكاة فيلر الشفاه 💋
                            </span>
                            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                                ✓ كونتور وتحديد الخدين 😊
                            </span>
                            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                                ✓ إشراق ونضارة البشرة ✨
                            </span>
                        </div>

                    </div>
                )}

                {/* Step 1: Camera Active */}
                {step === 1 && (
                    <div className="max-w-xl mx-auto">
                        <CameraView 
                            onFrameCapture={handleCameraCapture}
                            onCancel={handleReset}
                            primaryColor={primaryColor}
                            secondaryColor={secondaryColor}
                        />
                    </div>
                )}

                {/* Step 3: Loading AI Face Tracker */}
                {step === 3 && imageSrc && (
                    <div className="max-w-md mx-auto py-8">
                        <FaceTracker 
                            imageSrc={imageSrc}
                            onTrackingComplete={handleTrackingComplete}
                            onError={handleTrackingError}
                            primaryColor={primaryColor}
                        />
                    </div>
                )}

                {/* Step 4: Interactive Simulation Playground */}
                {step === 4 && imageSrc && trackingData && (
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 md:p-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            
                            {/* Hidden processing canvas */}
                            <FaceMeshRenderer 
                                imageSrc={imageSrc}
                                trackingData={trackingData}
                                activeSimulation={activeSimulation}
                                intensity={intensity}
                                onRenderComplete={setRenderedImg}
                            />

                            {/* Left Column: Visual Media Box */}
                            <div className="lg:col-span-6 flex flex-col items-center">
                                {isCompareMode && renderedImg ? (
                                    <BeforeAfterSlider 
                                        beforeImg={imageSrc}
                                        afterImg={renderedImg}
                                        primaryColor={primaryColor}
                                    />
                                ) : (
                                    <div className="relative w-full max-w-[320px] aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border-4 border-slate-900/80">
                                        <img 
                                            src={renderedImg || imageSrc} 
                                            className="w-full h-full object-cover" 
                                            alt="Beauty Simulation" 
                                        />
                                        
                                        <span className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md text-white text-[10px] font-black px-3 py-1 rounded-full border border-white/20">
                                            معاينة الذكاء الاصطناعي ✨
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Customization Controls */}
                            <div className="lg:col-span-6 space-y-6 text-right">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black text-slate-900">اختر الإجراء التجميلي المطلوب ✨</h3>
                                    <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                                        انقري على الإجراء لمشاهدة التغير الفوري على صورتكِ:
                                    </p>
                                </div>

                                {/* Options Checklist */}
                                <div className="grid grid-cols-1 gap-2.5">
                                    {[
                                        { key: 'skin_glow', label: '✨ نضارة وإشراق البشرة (Skin Glow)', desc: 'توريد ونضارة طبيعية متألقة للوجه' },
                                        { key: 'lip_enhancement', label: '💋 تحديد وامتلاء الشفاه (Lip Filler)', desc: 'تعديل الشفتين وإبراز الحجم الجذاب' },
                                        { key: 'cheek_enhancement', label: '😊 كونتور وتحديد الخدين (Cheek Contour)', desc: 'إبراز الوجنتين ونحت معالم الوجه' },
                                        { key: 'under_eye', label: '👁️ العناية بالهالات وتحت العين', desc: 'تقليل علامات التعب والهالات السوداء' },
                                        { key: 'skin_evenness', label: '🧴 توحيد لون ونقاء البشرة', desc: 'تصفية البشرة وتقليل إظهار المسام' }
                                    ].map((opt) => {
                                        const isActive = activeSimulation === opt.key;
                                        return (
                                            <button
                                                key={opt.key}
                                                type="button"
                                                onClick={() => handleSimulationSelect(opt.key)}
                                                className="p-3.5 rounded-2xl border text-right transition-all duration-200 flex items-center justify-between group focus:outline-none w-full shadow-xs"
                                                style={isActive ? {
                                                    borderColor: primaryColor,
                                                    backgroundColor: hexToRgba(primaryColor, '0.06'),
                                                    boxShadow: `0 4px 14px ${hexToRgba(primaryColor, '0.12')}`
                                                } : {
                                                    borderColor: '#f1f5f9',
                                                    backgroundColor: '#ffffff'
                                                }}
                                            >
                                                <div className="space-y-0.5">
                                                    <span style={isActive ? { color: primaryColor } : {}} className="text-xs font-black transition-colors block">
                                                        {opt.label}
                                                    </span>
                                                    <p className="text-[10px] text-slate-400 font-bold">
                                                        {opt.desc}
                                                    </p>
                                                </div>
                                                
                                                <span className="w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold transition-all shrink-0"
                                                      style={isActive ? {
                                                          backgroundColor: primaryColor,
                                                          borderColor: primaryColor,
                                                          color: '#ffffff'
                                                      } : {
                                                          borderColor: '#cbd5e1',
                                                          backgroundColor: '#ffffff'
                                                      }}>
                                                    {isActive ? '✓' : ''}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Intensity Slider */}
                                <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <div className="flex justify-between items-center text-xs font-black text-slate-700">
                                        <span>شدة الإجراء التجميلي: {intensity}%</span>
                                        <span className="text-[10px] text-slate-400 font-bold">تحكم بنسبة التغيير</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        value={intensity} 
                                        onChange={handleSliderChange}
                                        onMouseUp={handleSliderChangeComplete}
                                        onTouchEnd={handleSliderChangeComplete}
                                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                        style={{ accentColor: primaryColor }}
                                    />
                                </div>

                                {/* Comparison Options & Actions */}
                                <div className="pt-2 flex flex-wrap gap-3">
                                    <button
                                        onClick={handleSaveResult}
                                        className="px-6 py-4 rounded-2xl text-white font-black text-xs md:text-sm hover:scale-105 transition-all shadow-xl flex-grow"
                                        style={{ 
                                            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                            boxShadow: `0 8px 24px ${hexToRgba(primaryColor, '0.35')}`
                                        }}
                                    >
                                        احصلي على خطتك التجميلية وكود الخصم 15% 🎁
                                    </button>

                                    <button
                                        onClick={toggleCompareMode}
                                        className={`px-5 py-4 rounded-2xl font-black text-xs transition-all border ${
                                            isCompareMode 
                                                ? 'bg-slate-900 text-white border-slate-900' 
                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        {isCompareMode ? 'إلغاء المقارنة' : 'مقارنة (قبل / بعد)'}
                                    </button>

                                    <button
                                        onClick={handleReset}
                                        className="px-4 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs border border-slate-200"
                                    >
                                        تغيير الصورة
                                    </button>
                                </div>

                            </div>
                        </div>
                    </div>
                )}

                {/* Step 5: Lead Form Submission */}
                {step === 5 && (
                    <div className="max-w-xl mx-auto">
                        <LeadCaptureForm 
                            onSubmit={handleLeadSubmit}
                            isSubmitting={leadSubmitting}
                            primaryColor={primaryColor}
                            secondaryColor={secondaryColor}
                        />
                    </div>
                )}

                {/* Step 6: Success Screen & WhatsApp CTA */}
                {step === 6 && (
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 text-center p-8 md:p-12 space-y-6 flex flex-col items-center max-w-xl mx-auto animate-in zoom-in-95 duration-300">
                        <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-4xl text-emerald-500 shadow-md">
                            ✓
                        </div>
                        <div className="space-y-2">
                            <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                                تم تجهيز خطتكِ بنجاح 🎉
                            </span>
                            <h3 className="text-2xl font-black text-slate-900">تم حجز التقرير وكود الخصم 15%!</h3>
                            <p className="text-slate-500 text-xs md:text-sm leading-relaxed max-w-md mx-auto font-semibold">
                                شكراً لكِ. تم إرسال نتائج المحاكاة إلى فريق المستشارين بالعيادة لتنسيق موعد كشفيتكِ المجانية وتفعيل الخصم.
                            </p>
                        </div>

                        {/* WhatsApp CTA Button */}
                        <a
                            href={`https://wa.me/${(clinic?.phone || '920000001').replace(/[^0-9]/g, '')}?text=${encodeURIComponent('مرحباً، أكملت تجربة مرآة الجمال الذكية في الصفحة الرئيسية، وأود تفعيل كود الخصم 15% وحجز موعد استشارتي المجانية.')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-4 px-6 rounded-2xl text-white font-black text-xs md:text-sm hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
                            style={{ 
                                backgroundColor: '#25D366',
                                boxShadow: '0 8px 24px rgba(37, 211, 102, 0.35)'
                            }}
                        >
                            <span>تأكيد الخصم والحجز المباشر عبر الواتساب</span>
                            <span className="text-base">💬</span>
                        </a>

                        <button
                            onClick={handleReset}
                            className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors py-1 border-b border-dashed border-slate-300"
                        >
                            تجربة محاكاة جديدة ↺
                        </button>
                    </div>
                )}

            </div>
        </section>
    );
}
