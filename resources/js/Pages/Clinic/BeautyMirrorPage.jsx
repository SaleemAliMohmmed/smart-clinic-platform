import React, { useState, useEffect } from 'react';
import { usePage, Head, Link } from '@inertiajs/react';
import axios from 'axios';

import ClinicLayout from '@/Layouts/ClinicLayout';
import CameraView from '@/Components/BeautyMirror/CameraView';
import PhotoUploader from '@/Components/BeautyMirror/PhotoUploader';
import FaceTracker from '@/Components/BeautyMirror/FaceTracker';
import FaceMeshRenderer from '@/Components/BeautyMirror/FaceMeshRenderer';
import BeforeAfterSlider from '@/Components/BeautyMirror/BeforeAfterSlider';
import LeadCaptureForm from '@/Components/BeautyMirror/LeadCaptureForm';

// Helper to convert hex to rgba
const hexToRgba = (hex, alpha) => {
    if (!hex) return `rgba(0,0,0,${alpha})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function BeautyMirrorPage() {
    const { clinic } = usePage().props;
    const primaryColor = clinic?.primary_color || '#be185d';
    const secondaryColor = clinic?.secondary_color || '#d97706';

    const [step, setStep] = useState(0); // 0: intro, 1: camera, 2: photo, 3: tracking, 4: simulation, 5: lead, 6: success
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
    }, [clinic.id]);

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
        setStep(3); // Go to tracking loading step
        logMirrorEvent('photo_uploaded');
    };

    const handleCameraCapture = (dataUrl) => {
        setImageSrc(dataUrl);
        setStep(3); // Go to tracking loading step
    };

    const handleTrackingComplete = (data) => {
        setTrackingData(data);
        setStep(4); // Go to simulation playground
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
        setIntensity(50); // reset slider to middle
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
                setStep(5); // Go to lead form
            }
        })
        .catch(err => {
            console.error("Save image result error:", err);
            alert("حدث خطأ أثناء حفظ الصورة التشبيهية، يرجى المحاولة مجدداً.");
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
            source: 'beauty_mirror',
            session_id: sessionToken,
            lead_type: 'beauty_mirror',
            result_image_path: renderedImg ? renderedImg.substring(0, 100) : null // Store visual preview config or reference
        })
        .then(res => {
            setLeadSubmitting(false);
            setStep(6); // Go to success screen
            logMirrorEvent('lead_submitted_success');
        })
        .catch(err => {
            setLeadSubmitting(false);
            console.error("Lead submit error:", err);
            alert("فشل إرسال بياناتك، يرجى التحقق من المدخلات والمحاولة لاحقاً.");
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
        <ClinicLayout>
            <Head title="مرآة التجميل الذكية التفاعلية 🪞" />

            <div className="py-12 bg-white relative overflow-hidden min-h-screen">
                {/* Visual styling background elements */}
                <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none"
                     style={{ backgroundColor: primaryColor }} />
                <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none"
                     style={{ backgroundColor: secondaryColor }} />

                <div className="max-w-4xl mx-auto px-4 relative z-10">
                    
                    {/* Header */}
                    <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
                        <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm"
                              style={{
                                  backgroundColor: hexToRgba(secondaryColor, '0.08'),
                                  borderColor: hexToRgba(secondaryColor, '0.20'),
                                  color: secondaryColor
                              }}>
                            تقنية الذكاء الاصطناعي الفورية 🪞
                        </span>
                        <h2 className="text-3xl font-black text-slate-900">مرآة الجمال الذكية (AI Simulator)</h2>
                        <p className="text-slate-500 text-xs md:text-sm">جربي محاكاة بصرية تفاعلية لتفاصيل بشرتك والشفاه والخدود وقارني النتائج بخصوصية تامة!</p>
                    </div>

                    {/* Quality Check Error Banner */}
                    {errorMsg && (
                        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-between text-right animate-in fade-in duration-300">
                            <span className="text-red-700 text-xs font-bold leading-relaxed flex-grow">{errorMsg}</span>
                            <button onClick={() => setErrorMsg(null)} className="text-red-500 hover:text-red-700 text-xs font-black p-1">✕</button>
                        </div>
                    )}

                    {/* Step 0: Welcome & Mode Selection */}
                    {step === 0 && (
                        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-12 text-center flex flex-col items-center space-y-6 max-w-2xl mx-auto">
                            <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-inner border border-slate-50 bg-amber-50/20"
                                 style={{ color: secondaryColor }}>
                                🪞
                            </div>
                            
                            <div className="space-y-2">
                                <h3 className="text-xl md:text-2xl font-black text-slate-900">شغّلي الكاميرا وجربي المحاكاة الذكية</h3>
                                <p className="text-slate-500 text-xs md:text-sm max-w-md mx-auto leading-relaxed">
                                    افتحي الكاميرا الأمامية أو قومي برفع صورة واضحة من جهازك لتحديد مواضع التحسين ورسم مظهرك التجميلي المثالي.
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-md">
                                <button
                                    onClick={handleCameraStart}
                                    className="px-6 py-4 rounded-2xl text-white font-black text-xs md:text-sm hover:scale-102 transition-all shadow-lg flex-1"
                                    style={{ 
                                        background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                        boxShadow: `0 6px 20px ${hexToRgba(primaryColor, '0.30')}`
                                    }}
                                >
                                    📷 تشغيل الكاميرا المباشرة
                                </button>
                                
                                <label className="flex items-center justify-center px-6 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs md:text-sm hover:scale-102 transition-all border border-slate-200 flex-1 cursor-pointer">
                                    📁 رفع صورة من جهازك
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
                            </div>
                            
                            <p className="text-[10px] text-slate-400 font-semibold italic">
                                * التزام بالخصوصية: جميع عمليات رصد ملامح الوجه تتم داخل المتصفح ولا يتم تخزين أي بيانات حيوية.
                            </p>
                        </div>
                    )}

                    {/* Step 1: Camera Active */}
                    {step === 1 && (
                        <CameraView 
                            onFrameCapture={handleCameraCapture}
                            onCancel={handleReset}
                            primaryColor={primaryColor}
                            secondaryColor={secondaryColor}
                        />
                    )}

                    {/* Step 3: Loading AI Face Tracker */}
                    {step === 3 && imageSrc && (
                        <FaceTracker 
                            imageSrc={imageSrc}
                            onTrackingComplete={handleTrackingComplete}
                            onError={handleTrackingError}
                            primaryColor={primaryColor}
                        />
                    )}

                    {/* Step 4: Interactive Simulation Playground */}
                    {step === 4 && imageSrc && trackingData && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-in fade-in duration-300">
                            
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
                                    <div className="relative w-full max-w-[300px] aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border-4 border-slate-900/60">
                                        <img 
                                            src={renderedImg || imageSrc} 
                                            className="w-full h-full object-cover" 
                                            alt="Beauty Simulation" 
                                        />
                                        
                                        {/* Tag overlay */}
                                        <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                                            معاينة فورية
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Customization Controls */}
                            <div className="lg:col-span-6 space-y-6 text-right">
                                <div className="space-y-1">
                                    <h3 className="text-lg font-black text-slate-900">خيارات المحاكاة التجميلية ✨</h3>
                                    <p className="text-slate-400 text-xs font-semibold leading-relaxed">
                                        حددي إحدى الخدمات التالية لمشاهدة مدى تحسين مظهرك بالمرآة:
                                    </p>
                                </div>

                                {/* Checklist Grid */}
                                <div className="grid grid-cols-1 gap-3">
                                    {[
                                        { key: 'skin_glow', label: '✨ نضارة وإشراق البشرة', desc: 'توريد ونضارة طبيعية متألقة' },
                                        { key: 'lip_enhancement', label: '💋 تحديد وامتلاء الشفاه (فيلر)', desc: 'تعديل الشفايف وإبراز حجمها' },
                                        { key: 'cheek_enhancement', label: '😊 كونتور وتحديد الخدين', desc: 'إبراز عظام الوجنتين وشد الملامح' },
                                        { key: 'under_eye', label: '👁️ العناية بالهالات وتحت العين', desc: 'تقليل الهالات والتعب تحت العينين' },
                                        { key: 'skin_evenness', label: '🧴 توحيد لون ونقاء البشرة', desc: 'تصفية البشرة وتقليل المسام' }
                                    ].map((opt) => {
                                        const isActive = activeSimulation === opt.key;
                                        return (
                                            <button
                                                key={opt.key}
                                                type="button"
                                                onClick={() => handleSimulationSelect(opt.key)}
                                                className="p-3.5 rounded-2xl border text-right transition-all duration-200 flex items-center justify-between group focus:outline-none w-full shadow-sm hover:border-slate-300"
                                                style={isActive ? {
                                                    borderColor: primaryColor,
                                                    backgroundColor: hexToRgba(primaryColor, '0.04'),
                                                    boxShadow: `0 4px 12px ${hexToRgba(primaryColor, '0.08')}`
                                                } : {
                                                    borderColor: '#f1f5f9',
                                                    backgroundColor: '#f8fafc/50'
                                                }}
                                            >
                                                <div className="space-y-0.5">
                                                    <span style={isActive ? { color: primaryColor } : {}} className="text-xs font-black transition-colors block">
                                                        {opt.label}
                                                    </span>
                                                    <p className="text-[10px] text-slate-400 font-semibold">
                                                        {opt.desc}
                                                    </p>
                                                </div>
                                                
                                                <span className="w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold transition-all"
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
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold px-1">
                                        <span>شدة التأثير: {intensity}%</span>
                                        <span>قوة الإجراء</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        value={intensity} 
                                        onChange={handleSliderChange}
                                        onMouseUp={handleSliderChangeComplete}
                                        onTouchEnd={handleSliderChangeComplete}
                                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                        style={{ accentColor: primaryColor }}
                                    />
                                </div>

                                {/* Comparison Options & Actions */}
                                <div className="pt-2 flex flex-wrap gap-4">
                                    <button
                                        onClick={handleSaveResult}
                                        className="px-6 py-3.5 rounded-2xl text-white font-black text-xs md:text-sm hover:scale-102 transition-all shadow-lg flex-grow"
                                        style={{ 
                                            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                            boxShadow: `0 6px 20px rgba(190, 24, 93, 0.3)`
                                        }}
                                    >
                                        احصلي على خطتك التجميلية مجاناً 🎁
                                    </button>

                                    <button
                                        onClick={toggleCompareMode}
                                        className={`px-5 py-3.5 rounded-2xl font-black text-xs transition-all border ${
                                            isCompareMode 
                                                ? 'bg-slate-800 text-white border-slate-800' 
                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        {isCompareMode ? 'إلغاء المقارنة' : 'مقارنة (قبل / بعد)'}
                                    </button>

                                    <button
                                        onClick={handleReset}
                                        className="px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs border border-slate-200"
                                    >
                                        تغيير الصورة
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 5: Lead Form Submission */}
                    {step === 5 && (
                        <LeadCaptureForm 
                            onSubmit={handleLeadSubmit}
                            isSubmitting={leadSubmitting}
                            primaryColor={primaryColor}
                            secondaryColor={secondaryColor}
                        />
                    )}

                    {/* Step 6: Success Screen & WhatsApp CTA */}
                    {step === 6 && (
                        <div className="text-center py-10 space-y-6 flex flex-col items-center max-w-xl mx-auto animate-in zoom-in-95 duration-300">
                            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-3xl text-emerald-500 shadow-md">
                                ✓
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl md:text-2xl font-black text-slate-900">تم حجز تقريركِ وعرضكِ بنجاح!</h3>
                                <p className="text-slate-500 text-xs md:text-sm leading-relaxed max-w-md mx-auto">
                                    لقد أرسلنا تفاصيل محاكاتكِ وكود خصم الـ 15% إلى منسقينا. سيقوم أحد مستشارينا بالتواصل معكِ فوراً لإرسال ملف الخطة وحجز موعد استشارتك المجانية.
                                </p>
                            </div>

                            {/* WhatsApp Button */}
                            <a
                                href={`https://wa.me/${clinic.phone || '920000001'}?text=${encodeURIComponent('مرحباً، أكملت تجربة AI Beauty Mirror وأرغب في تفعيل كود الخصم 15% الخاص بي وحجز موعد استشارة.')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-8 py-4 rounded-xl text-white font-black text-xs md:text-sm hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                                style={{ 
                                    backgroundColor: '#25D366',
                                    boxShadow: '0 6px 20px rgba(37, 211, 102, 0.3)'
                                }}
                            >
                                💬 تفعيل الخصم والحجز الفوري عبر واتساب
                            </a>

                            <button
                                onClick={handleReset}
                                className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors py-1 border-b border-dashed border-slate-300"
                            >
                                تجربة محاكاة جديدة
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </ClinicLayout>
    );
}
