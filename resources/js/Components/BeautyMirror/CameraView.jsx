import React, { useEffect, useRef, useState } from 'react';

export default function CameraView({ onFrameCapture, onCancel, primaryColor = '#be185d', secondaryColor = '#d97706' }) {
    const videoRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        startCamera();
        return () => {
            stopCamera();
        };
    }, []);

    const startCamera = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Request camera access - prefer user-facing camera
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                },
                audio: false
            });
            
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play()
                        .then(() => setIsLoading(false))
                        .catch(err => {
                            console.error("Video play failed:", err);
                            setError("فشل تشغيل بث الكاميرا");
                        });
                };
            }
        } catch (err) {
            console.error("Webcam access error:", err);
            setError("لم نتمكن من الوصول إلى الكاميرا. يرجى التحقق من أذونات المتصفح");
            setIsLoading(false);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const handleCapture = () => {
        if (videoRef.current && videoRef.current.readyState === 4) {
            const video = videoRef.current;
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            const ctx = canvas.getContext('2d');
            
            // Mirror image horizontally for natural camera feel
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
            onFrameCapture(dataUrl);
            stopCamera();
        }
    };

    return (
        <div className="flex flex-col items-center space-y-6 w-full max-w-md mx-auto">
            {error ? (
                <div className="text-center p-6 bg-red-50 rounded-3xl border border-red-100 space-y-4">
                    <p className="text-red-600 text-xs font-bold leading-relaxed">{error}</p>
                    <button
                        onClick={startCamera}
                        className="px-5 py-2.5 rounded-xl text-xs font-black bg-red-600 text-white shadow hover:scale-102 transition-all"
                    >
                        إعادة المحاولة
                    </button>
                    <button
                        onClick={onCancel}
                        className="block w-full text-slate-500 hover:text-slate-700 text-xs font-bold underline"
                    >
                        العودة للخلف
                    </button>
                </div>
            ) : (
                <div className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-black border-4 border-slate-900">
                    {/* Live Video Feed */}
                    <video
                        ref={videoRef}
                        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                        playsInline
                        muted
                    />

                    {/* Loading State Overlay */}
                    {isLoading && (
                        <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center space-y-3 z-10 text-white">
                            <div className="h-8 w-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
                            <p className="text-xs font-bold tracking-wider">جاري فتح الكاميرا...</p>
                        </div>
                    )}

                    {/* AI Face Scanner Guides */}
                    {!isLoading && (
                        <>
                            {/* Target Oval Overlay */}
                            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                <div className="w-[70%] h-[70%] rounded-[50%/40%] border-[3px] border-dashed border-white/50 animate-[pulse_2s_infinite] shadow-[0_0_0_9999px_rgba(15,23,42,0.4)]" />
                            </div>

                            {/* Horizontal Scanline Effect */}
                            <div 
                                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_12px_#fbbf24] animate-bounce opacity-70"
                                style={{ animationDuration: '3.5s', backgroundColor: secondaryColor }} 
                            />

                            {/* Scanning points status text */}
                            <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md px-4 py-2.5 rounded-xl text-center text-[10px] text-amber-400 font-black tracking-wider font-mono">
                                [ وضع الوجه داخل الإطار // مستشعر الكاميرا نشط ]
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Controls */}
            {!isLoading && !error && (
                <div className="flex gap-4 w-full justify-center px-4">
                    <button
                        onClick={handleCapture}
                        className="px-6 py-3.5 rounded-2xl text-white font-black text-xs md:text-sm hover:scale-102 transition-all shadow-lg flex-1 flex items-center justify-center gap-2"
                        style={{ 
                            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                            boxShadow: `0 6px 20px rgba(190, 24, 93, 0.3)`
                        }}
                    >
                        📸 التقاط وتحليل الصورة
                    </button>
                    <button
                        onClick={onCancel}
                        className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs hover:scale-102 transition-all border border-slate-200"
                    >
                        إلغاء
                    </button>
                </div>
            )}
        </div>
    );
}
