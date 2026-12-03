import React, { useState } from 'react';
import axios from 'axios';
import AnalysisIntro from './AnalysisIntro';
import ImageUploader from './ImageUploader';
import CameraCapture from './CameraCapture';
import FaceValidationView from './FaceValidationView';
import AnalysisProgress from './AnalysisProgress';
import PreliminaryResultView from './PreliminaryResultView';
import FullSkinReport from './FullSkinReport';
import { detectAndValidateFace } from '@/Utils/skinFaceDetector';

export default function SkinAnalysisModal({
    clinic,
    services = [],
    doctors = [],
    onClose,
    primaryColor = '#d946ef',
    secondaryColor = '#8b5cf6'
}) {
    // Flow states: 'intro' | 'uploader' | 'camera' | 'validating' | 'rejected' | 'analyzing' | 'preliminary' | 'full_report'
    const [step, setStep] = useState('intro');
    const [previewUrl, setPreviewUrl] = useState(null);
    const [sessionUuid, setSessionUuid] = useState(null);
    const [validationError, setValidationError] = useState(null);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [overallScore, setOverallScore] = useState(68);
    const [whatsappUrl, setWhatsappUrl] = useState(null);

    // Initialize session with Laravel API
    const initSession = async () => {
        try {
            const res = await axios.post(`/api/skin-analysis/start/${clinic.slug}`);
            if (res.data?.success && res.data?.session) {
                setSessionUuid(res.data.session.session_uuid);
                return res.data.session.session_uuid;
            }
        } catch (err) {
            console.error("Failed to start skin analysis session:", err);
        }
        return null;
    };

    // Handle Selected / Captured Image Process Flow
    const handleImageProcess = async (imgElement, dataUrl) => {
        setPreviewUrl(dataUrl);
        setStep('validating');

        // 1. Client-Side Face & Quality Validation (Crucial Rule)
        const faceRes = await detectAndValidateFace(imgElement);

        if (!faceRes.valid) {
            setValidationError(faceRes.message || 'لم نتمكن من العثور على وجه واضح في الصورة.');
            setStep('rejected');
            return;
        }

        setStep('analyzing');

        // Ensure session exists
        let currentUuid = sessionUuid;
        if (!currentUuid) {
            currentUuid = await initSession();
        }

        // 2. Server-Side AI Analysis Call
        try {
            const apiRes = await axios.post(`/api/skin-analysis/analyze/${clinic.slug}`, {
                session_uuid: currentUuid,
                image_base64: faceRes.imageBase64 || dataUrl,
            });

            if (apiRes.data?.success && apiRes.data?.analysis) {
                const analysisData = apiRes.data.analysis;
                setOverallScore(analysisData.overall_score || 68);
                setAnalysisResult(analysisData.result || null);

                setTimeout(() => {
                    setStep('preliminary');
                }, 1200);
            } else {
                setOverallScore(68);
                setTimeout(() => {
                    setStep('preliminary');
                }, 1200);
            }
        } catch (err) {
            console.error("Analysis API error:", err);
            if (err.response?.status === 422) {
                setValidationError(err.response?.data?.message || 'لم نتمكن من العثور على وجه واضح في الصورة.');
                setStep('rejected');
            } else {
                setOverallScore(68);
                setTimeout(() => {
                    setStep('preliminary');
                }, 1200);
            }
        }
    };

    const handleLeadSuccess = (leadResponse) => {
        if (leadResponse?.whatsapp_url) {
            setWhatsappUrl(leadResponse.whatsapp_url);
        }
        setStep('full_report');
    };

    const handleWhatsAppClick = () => {
        axios.post(`/api/skin-analysis/event/${clinic.slug}`, {
            session_uuid: sessionUuid,
            event: 'whatsapp_clicked',
        }).catch(err => console.error("Event log error:", err));

        if (whatsappUrl) {
            window.open(whatsappUrl, '_blank');
        } else {
            const clinicPhone = (clinic.phone || '966500000000').replace(/[^0-9]/g, '');
            const msg = encodeURIComponent(`مرحباً عيادة ${clinic.name}، أود حجز استشارة ومناقشة تقرير تحليل البشرة بالذكاء الاصطناعي.`);
            window.open(`https://wa.me/${clinicPhone}?text=${msg}`, '_blank');
        }
    };

    const handleDoctorConsult = () => {
        axios.post(`/api/skin-analysis/event/${clinic.slug}`, {
            session_uuid: sessionUuid,
            event: 'booking_clicked',
        }).catch(err => console.error("Event log error:", err));

        alert(`شُكراً لاهتمامكِ! تم توجيه طلبكِ لكادر أخصائيات عيادة ${clinic.name}. وسيتم التواصل معكِ فوراً.`);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
            {/* Modal Container */}
            <div className="relative bg-white rounded-3xl md:rounded-[2.5rem] shadow-2xl border border-slate-100 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden text-right animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0 dir-rtl">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-pink-500 animate-pulse" />
                        <h3 className="font-black text-slate-900 text-sm md:text-base">
                            تحليل البشرة بالذكاء الاصطناعي - {clinic.name}
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors font-bold text-sm"
                    >
                        ✕
                    </button>
                </div>

                {/* Modal Body Content */}
                <div className="p-6 md:p-8 overflow-y-auto flex-grow space-y-6">
                    {step === 'intro' && (
                        <AnalysisIntro
                            onSelectUpload={() => setStep('uploader')}
                            onSelectCamera={() => setStep('camera')}
                            primaryColor={primaryColor}
                        />
                    )}

                    {step === 'uploader' && (
                        <ImageUploader
                            onFileSelected={handleImageProcess}
                            onCancel={() => setStep('intro')}
                            primaryColor={primaryColor}
                        />
                    )}

                    {step === 'camera' && (
                        <CameraCapture
                            onCapture={handleImageProcess}
                            onCancel={() => setStep('intro')}
                            primaryColor={primaryColor}
                        />
                    )}

                    {step === 'validating' && (
                        <FaceValidationView
                            isScanning={true}
                            primaryColor={primaryColor}
                        />
                    )}

                    {step === 'rejected' && (
                        <FaceValidationView
                            isScanning={false}
                            errorMessage={validationError}
                            onRetry={() => setStep('intro')}
                            primaryColor={primaryColor}
                        />
                    )}

                    {step === 'analyzing' && (
                        <AnalysisProgress
                            previewUrl={previewUrl}
                            primaryColor={primaryColor}
                        />
                    )}

                    {step === 'preliminary' && (
                        <PreliminaryResultView
                            overallScore={overallScore}
                            sessionUuid={sessionUuid}
                            clinic={clinic}
                            onLeadSuccess={handleLeadSuccess}
                            primaryColor={primaryColor}
                        />
                    )}

                    {step === 'full_report' && (
                        <FullSkinReport
                            result={analysisResult}
                            overallScore={overallScore}
                            previewUrl={previewUrl}
                            clinic={clinic}
                            services={services}
                            doctors={doctors}
                            onBookService={(svcName) => {
                                handleDoctorConsult();
                            }}
                            onDoctorConsult={handleDoctorConsult}
                            onWhatsAppClick={handleWhatsAppClick}
                            primaryColor={primaryColor}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
