import React, { useRef, useState, useEffect } from 'react';

export default function CameraCapture({ onCapture, onCancel, primaryColor = '#d946ef' }) {
    const videoRef = useRef(null);
    const fileInputRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [cameraError, setCameraError] = useState(null);

    useEffect(() => {
        let currentStream = null;

        async function startCamera() {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setCameraError('متصفحك لا يدعم فتح الكاميرا المباشرة، يمكنك استخدام زر الكاميرا الأصلي للجهاز.');
                return;
            }

            try {
                // First try with facingMode constraint
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'user' },
                    audio: false
                });
                currentStream = mediaStream;
                setStream(mediaStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            } catch (err) {
                console.warn("First camera attempt failed, trying fallback constraints...", err);
                try {
                    // Fallback to basic video constraint
                    const mediaStream = await navigator.mediaDevices.getUserMedia({
                        video: true,
                        audio: false
                    });
                    currentStream = mediaStream;
                    setStream(mediaStream);
                    if (videoRef.current) {
                        videoRef.current.srcObject = mediaStream;
                    }
                } catch (fallbackErr) {
                    console.error("Camera access error:", fallbackErr);
                    setCameraError('لم نتمكن من الوصول لكاميرا المتصفح مباشرة. يمكنك استخدام زر التقديم لكاميرا الجهاز الأساسية أو رفع صورة.');
                }
            }
        }

        startCamera();

        return () => {
            if (currentStream) {
                currentStream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleCaptureFromVideo = () => {
        if (!videoRef.current) return;

        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

        const img = new Image();
        img.onload = () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            onCapture(img, dataUrl);
        };
        img.src = dataUrl;
    };

    const handleNativeCameraFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const img = new Image();
            img.onload = () => {
                onCapture(img, evt.target.result);
            };
            img.src = evt.target.result;
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="space-y-5 text-center dir-rtl">
            <h3 className="text-xl font-black text-slate-900">
                التقاط صورة أمامية للوجه 📸
            </h3>

            {/* Hidden Native Camera Input Fallback */}
            <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                capture="user"
                onChange={handleNativeCameraFile}
                className="hidden"
            />

            {cameraError ? (
                <div className="p-6 bg-amber-50 border border-amber-200 text-amber-900 rounded-3xl text-xs font-bold space-y-4 max-w-md mx-auto">
                    <p className="leading-relaxed font-semibold">{cameraError}</p>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="px-6 py-3.5 rounded-2xl text-white font-black text-sm shadow-lg hover:scale-105 transition-transform flex items-center justify-center gap-2"
                            style={{ background: primaryColor }}
                        >
                            <span>فتح كاميرا الجهاز 📸</span>
                        </button>

                        <button
                            onClick={onCancel}
                            className="px-5 py-3.5 rounded-2xl bg-white border border-amber-300 text-slate-700 font-bold text-xs hover:bg-slate-50"
                        >
                            العودة لرفع صورة من الجهاز
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Camera Frame Viewport */}
                    <div className="relative w-full max-w-sm mx-auto h-72 rounded-3xl overflow-hidden bg-slate-900 border-4 border-white shadow-2xl">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover transform -scale-x-100"
                        />

                        {/* Facial Oval Guide */}
                        <div className="absolute inset-6 border-2 border-dashed border-pink-400/80 rounded-[4rem] pointer-events-none flex flex-col items-center justify-between p-4">
                            <span className="text-[10px] text-pink-200 font-mono bg-slate-900/60 px-2.5 py-1 rounded-full">
                                [ضعِ الوجه داخل الإطار]
                            </span>
                            <span className="text-[10px] text-pink-200 font-mono bg-slate-900/60 px-2.5 py-1 rounded-full">
                                [إضاءة جيدة • بدون فلاتر]
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3">
                        <button
                            onClick={handleCaptureFromVideo}
                            className="px-8 py-3.5 rounded-2xl text-white font-black text-sm shadow-xl hover:scale-105 transition-transform flex items-center gap-2"
                            style={{ background: primaryColor }}
                        >
                            <span>التقاط الصورة 📸</span>
                        </button>

                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="px-5 py-3.5 rounded-2xl bg-pink-50 text-pink-700 font-bold text-xs border border-pink-200 hover:bg-pink-100"
                        >
                            كاميرا الجهاز الأصلية 📱
                        </button>

                        <button
                            onClick={onCancel}
                            className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                        >
                            إلغاء
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
