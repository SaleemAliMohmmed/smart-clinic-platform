import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import ClinicLayout from '@/Layouts/ClinicLayout';
import ImageUploader from '@/Components/SmileScore/ImageUploader';
import CameraCapture from '@/Components/SmileScore/CameraCapture';
import ImageValidator from '@/Components/SmileScore/ImageValidator';
import SmileAnalyzer from '@/Components/SmileScore/SmileAnalyzer';
import SmileProfileResults from '@/Components/SmileScore/SmileProfileResults';
import SmileLeadModal from '@/Components/SmileScore/SmileLeadModal';
import DoctorAIChatDrawer from '@/Components/DoctorAI/DoctorAIChatDrawer';
import { analyzeSmileImage } from '@/Utils/smileCvAnalyzer';

export default function SmileScorePage({ clinic, session, doctors, services }) {
    const [step, setStep] = useState('upload'); // 'upload' | 'camera' | 'rejected' | 'analyzing' | 'results'
    const [previewUrl, setPreviewUrl] = useState(null);
    const [cvResult, setCvResult] = useState(null);
    const [rejectionReason, setRejectionReason] = useState(null);
    const [showLeadModal, setShowLeadModal] = useState(false);
    const [preselectedService, setPreselectedService] = useState('');
    
    // Doctor AI Chat Drawer state
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const primaryColor = clinic.primary_color || '#0891b2';

    // Handle Image Selection (File Upload or Camera Capture)
    const handleImageProcessed = async (imgElement, dataUrl) => {
        setPreviewUrl(dataUrl);
        setStep('analyzing');

        // 1. Client-Side Computer Vision ROI & Mouth Check
        const res = await analyzeSmileImage(imgElement);

        if (!res.valid) {
            setCvResult(res);
            setRejectionReason(res.reason || 'TEETH_NOT_VISIBLE');
            setStep('rejected');

            axios.post('/api/smile/analyze', {
                session_uuid: session.session_uuid,
                valid: false,
                reason: res.reason || 'TEETH_NOT_VISIBLE',
                image_base64: res.imageBase64 || dataUrl,
            }).catch(err => console.error("Rejection log error:", err));

            return;
        }

        // 2. Save Analysis to Backend API (triggers Gemini Vision AI Analysis)
        try {
            const apiRes = await axios.post('/api/smile/analyze', {
                session_uuid: session.session_uuid,
                valid: true,
                symmetry_score: res.scores?.symmetry,
                color_consistency_score: res.scores?.colorConsistency,
                visible_alignment_score: res.scores?.visibleAlignment,
                visibility_score: res.scores?.visibility,
                image_base64: res.imageBase64 || dataUrl,
                metadata: res.metadata,
            });

            if (apiRes.data?.success && apiRes.data?.analysis) {
                const updated = apiRes.data.analysis;
                setCvResult({
                    ...res,
                    scores: {
                        symmetry: updated.symmetry_score,
                        colorConsistency: updated.color_consistency_score,
                        visibleAlignment: updated.visible_alignment_score,
                        visibility: updated.visibility_score,
                    },
                    metadata: updated.metadata || res.metadata,
                });
            } else {
                setCvResult(res);
            }

            setTimeout(() => {
                setStep('results');
            }, 1000);
        } catch (err) {
            console.error("Save analysis error:", err);
            if (err.response?.status === 422) {
                setRejectionReason(err.response?.data?.reason || 'TEETH_NOT_VISIBLE');
                setStep('rejected');
            } else {
                setCvResult(res);
                setTimeout(() => {
                    setStep('results');
                }, 1000);
            }
        }
    };

    const handleDoctorConsultClick = () => {
        const firstDoc = doctors?.[0] ? { ...doctors[0], clinic } : null;
        if (firstDoc) {
            setSelectedDoctor(firstDoc);
            setIsDrawerOpen(true);
        }
    };

    return (
        <ClinicLayout clinic={clinic}>
            <Head title={`Smile Profile 🦷 - ${clinic.name}`} />

            <div className="min-h-[85vh] py-8 md:py-12 px-4 bg-slate-50/50">
                {/* Step 1: Upload / Select Image */}
                {step === 'upload' && (
                    <ImageUploader 
                        onImageSelected={handleImageProcessed}
                        onCameraClick={() => setStep('camera')}
                        primaryColor={primaryColor}
                    />
                )}

                {/* Step Camera Capture Modal */}
                {step === 'camera' && (
                    <CameraCapture
                        onCapture={handleImageProcessed}
                        onClose={() => setStep('upload')}
                        primaryColor={primaryColor}
                    />
                )}

                {/* Step Rejected Screen */}
                {step === 'rejected' && (
                    <ImageValidator
                        reason={rejectionReason}
                        onRetry={() => setStep('upload')}
                        primaryColor={primaryColor}
                    />
                )}

                {/* Step Analyzing Screen */}
                {step === 'analyzing' && (
                    <SmileAnalyzer
                        previewUrl={previewUrl}
                        primaryColor={primaryColor}
                    />
                )}

                {/* Step Results Screen */}
                {step === 'results' && (
                    <SmileProfileResults
                        scores={cvResult?.scores}
                        metadata={cvResult?.metadata}
                        previewUrl={previewUrl}
                        clinic={clinic}
                        doctors={doctors}
                        services={services}
                        primaryColor={primaryColor}
                        onOpenLeadModal={(svcName = '') => {
                            setPreselectedService(svcName);
                            setShowLeadModal(true);
                        }}
                        onDoctorConsultClick={handleDoctorConsultClick}
                    />
                )}
            </div>

            {/* Lead Modal */}
            {showLeadModal && (
                <SmileLeadModal
                    sessionUuid={session.session_uuid}
                    preselectedService={preselectedService}
                    onClose={() => setShowLeadModal(false)}
                    primaryColor={primaryColor}
                />
            )}

            {/* Doctor AI Chat Drawer */}
            {selectedDoctor && (
                <DoctorAIChatDrawer
                    doctor={selectedDoctor}
                    isOpen={isDrawerOpen}
                    onClose={() => setIsDrawerOpen(false)}
                    onBookingClick={() => {
                        setIsDrawerOpen(false);
                        setShowLeadModal(true);
                    }}
                />
            )}
        </ClinicLayout>
    );
}
