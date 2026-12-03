import React, { useEffect, useState } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';

export default function FaceTracker({ imageSrc, onTrackingComplete, onError, primaryColor = '#be185d' }) {
    const [status, setStatus] = useState('جاري تحميل محلل الملامح الذكي (AI)...');
    const [progress, setProgress] = useState(10);

    useEffect(() => {
        if (imageSrc) {
            analyzeImage();
        }
    }, [imageSrc]);

    const analyzeImage = async () => {
        try {
            setProgress(30);
            setStatus('تهيئة بيئة التحليل...');
            
            // 1. Load Fileset Resolver
            const filesetResolver = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
            );
            
            setProgress(60);
            setStatus('جاري جلب نموذج تتبع الوجه...');

            // 2. Create Face Landmarker
            const faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
                baseOptions: {
                    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
                    delegate: "GPU"
                },
                runningMode: "IMAGE",
                numFaces: 2 // Detect if multiple faces exist
            });

            setProgress(80);
            setStatus('جاري تحليل صورتك وملامح الوجه...');

            // 3. Create helper Image object to pass to landmarker
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = imageSrc;
            img.onload = () => {
                // Run detection
                const result = faceLandmarker.detect(img);
                
                faceLandmarker.close(); // Clean up WebGL resources
                
                setProgress(100);
                performQualityChecks(result, img);
            };
            img.onerror = () => {
                faceLandmarker.close();
                onError('فشل في تحميل الصورة للتحليل');
            };

        } catch (err) {
            console.error("AI Face Landmarker Load Error:", err);
            onError('حدث خطأ أثناء تشغيل محرك الذكاء الاصطناعي لتتبع الوجه');
        }
    };

    const performQualityChecks = (result, img) => {
        const landmarks = result.faceLandmarks;

        // Check 1: Is there a face detected?
        if (!landmarks || landmarks.length === 0) {
            onError('لم يتم العثور على أي وجه في الصورة. يرجى التقاط صورة واضحة لوجهك مباشرة.');
            return;
        }

        // Check 2: Are there multiple faces?
        if (landmarks.length > 1) {
            onError('تم اكتشاف أكثر من وجه واحد في الإطار. يرجى التأكد من وجود شخص واحد فقط أمام الكاميرا.');
            return;
        }

        const face = landmarks[0];
        
        // Calculate Bounding Box coordinates
        let minX = 1, maxX = 0, minY = 1, maxY = 0;
        face.forEach(pt => {
            if (pt.x < minX) minX = pt.x;
            if (pt.x > maxX) maxX = pt.x;
            if (pt.y < minY) minY = pt.y;
            if (pt.y > maxY) maxY = pt.y;
        });

        const width = maxX - minX;
        const height = maxY - minY;

        // Check 3: Is face too far?
        if (width < 0.20 || height < 0.20) {
            onError('أنت بعيد جداً عن الكاميرا. يرجى الاقتراب قليلاً لتسهيل التعرف على الملامح.');
            return;
        }

        // Check 4: Is face too close?
        if (width > 0.90 || height > 0.90) {
            onError('أنت قريب جداً من الكاميرا. يرجى التراجع قليلاً لعرض وجهك بالكامل.');
            return;
        }

        // Check 5: Is face partially out of frame boundaries?
        if (minX < 0.02 || maxX > 0.98 || minY < 0.02 || maxY > 0.98) {
            onError('جزء من وجهك خارج حدود الإطار. يرجى توسيط وجهك بوضوح أمام الكاميرا.');
            return;
        }

        // Successful check
        onTrackingComplete({
            landmarks: face,
            imageWidth: img.naturalWidth || img.width,
            imageHeight: img.naturalHeight || img.height,
        });
    };

    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-6 text-center bg-white rounded-3xl border border-slate-100 max-w-sm mx-auto shadow-md">
            <div className="relative flex items-center justify-center w-20 h-20">
                {/* Circular pulsing progress ring */}
                <div 
                    className="absolute inset-0 rounded-full border-4 border-slate-100" 
                    style={{ borderTopColor: primaryColor }}
                />
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-2xl shadow-inner animate-pulse">
                    🤖
                </div>
            </div>

            <div className="space-y-2">
                <h4 className="text-sm font-black text-slate-800">{status}</h4>
                <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden mx-auto">
                    <div 
                        className="h-full transition-all duration-300 rounded-full"
                        style={{ width: `${progress}%`, backgroundColor: primaryColor }}
                    />
                </div>
            </div>

            <p className="text-[10px] text-slate-400 font-semibold max-w-xs leading-relaxed">
                يتم تشغيل الذكاء الاصطناعي وتتبع ملامح الوجه محلياً بالكامل داخل متصفحك لضمان أعلى مستويات الخصوصية والأمان لصورك.
            </p>
        </div>
    );
}
