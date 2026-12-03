import React, { useRef, useEffect, useState } from 'react';

export default function CameraCapture({ onCapture, onClose, primaryColor = '#0891b2' }) {
    const videoRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let currentStream = null;

        navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false,
        }).then((mediaStream) => {
            currentStream = mediaStream;
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        }).catch((err) => {
            console.error("Camera access error:", err);
            setError("لم نتمكن من الوصول للكاميرا. يرجى التأكد من السماح للصلاحيات أو اختيار رفع صورة.");
        });

        return () => {
            if (currentStream) {
                currentStream.getTracks().forEach((track) => track.stop());
            }
        };
    }, []);

    const handleTakePhoto = () => {
        if (!videoRef.current) return;
        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg');
            const img = new Image();
            img.onload = () => onCapture(img, dataUrl);
            img.src = dataUrl;
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 dir-rtl">
            <div className="w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl relative flex flex-col">
                {/* Header */}
                <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                    <span className="font-bold text-sm md:text-base flex items-center gap-2">
                        📸 التقاط صورة الابتسامة
                    </span>
                    <button 
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 font-bold"
                    >
                        ✕
                    </button>
                </div>

                {/* Video Container with Frame Guide */}
                <div className="relative aspect-[4/3] bg-black flex items-center justify-center overflow-hidden">
                    {error ? (
                        <div className="p-6 text-center text-red-400 font-medium text-sm">
                            {error}
                        </div>
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="w-full h-full object-cover transform -scale-x-100"
                            />

                            {/* Overlay Smile Guide */}
                            <div className="absolute inset-0 border-2 border-white/20 pointer-events-none flex flex-col items-center justify-center p-6">
                                <div className="w-48 h-48 rounded-full border-2 border-dashed border-cyan-400/80 flex items-center justify-center animate-pulse">
                                    <div className="w-36 h-20 rounded-full border-2 border-white/90 border-t-transparent flex items-center justify-center">
                                        <span className="text-2xl opacity-70">😁</span>
                                    </div>
                                </div>
                                <span className="mt-4 px-3 py-1.5 rounded-full bg-slate-900/80 text-white text-xs font-bold shadow-md">
                                    ابتسمي بحيث تظهر الأسنان الأمامية بوضوح
                                </span>
                            </div>
                        </>
                    )}
                </div>

                {/* Actions */}
                <div className="p-5 bg-white flex items-center justify-between gap-3">
                    <button
                        onClick={onClose}
                        className="px-5 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
                    >
                        إلغاء
                    </button>

                    <button
                        onClick={handleTakePhoto}
                        disabled={!!error}
                        className="flex-grow py-3.5 px-6 rounded-xl text-white font-black text-sm md:text-base shadow-lg transition-all active:scale-95 disabled:opacity-50"
                        style={{ background: primaryColor }}
                    >
                        التقاط وتحليل الصورة 🦷
                    </button>
                </div>
            </div>
        </div>
    );
}
