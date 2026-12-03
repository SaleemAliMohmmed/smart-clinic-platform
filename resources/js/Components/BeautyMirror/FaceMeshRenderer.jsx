import React, { useEffect, useRef } from 'react';

// Indices of key MediaPipe landmarks
const FACE_OUTLINE = [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 
    152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
];

const LEFT_EYE = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE = [263, 387, 385, 362, 380, 373];
const OUTER_LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];

export default function FaceMeshRenderer({ 
    imageSrc, 
    trackingData, 
    activeSimulation, 
    intensity, 
    onRenderComplete 
}) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (imageSrc && trackingData) {
            renderSimulation();
        }
    }, [imageSrc, trackingData, activeSimulation, intensity]);

    const renderSimulation = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const { landmarks, imageWidth, imageHeight } = trackingData;

        // Set canvas dimensions
        canvas.width = imageWidth;
        canvas.height = imageHeight;

        // Load base image
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = imageSrc;
        img.onload = () => {
            // Draw baseline original image
            ctx.drawImage(img, 0, 0, imageWidth, imageHeight);

            if (!activeSimulation || intensity === 0) {
                // Return base render if no filter is active
                if (onRenderComplete) onRenderComplete(canvas.toDataURL('image/jpeg', 0.95));
                return;
            }

            const alpha = intensity / 100;

            switch (activeSimulation) {
                case 'skin_glow':
                    applySkinGlow(ctx, landmarks, imageWidth, imageHeight, alpha);
                    break;
                case 'lip_enhancement':
                    applyLipEnhancement(ctx, landmarks, imageWidth, imageHeight, alpha);
                    break;
                case 'cheek_enhancement':
                    applyCheekEnhancement(ctx, landmarks, imageWidth, imageHeight, alpha);
                    break;
                case 'under_eye':
                    applyUnderEyeBrightening(ctx, landmarks, imageWidth, imageHeight, alpha);
                    break;
                case 'skin_evenness':
                    applySkinEvenness(ctx, landmarks, imageWidth, imageHeight, img, alpha);
                    break;
                default:
                    break;
            }

            // Callback with generated frame data URL
            if (onRenderComplete) {
                onRenderComplete(canvas.toDataURL('image/jpeg', 0.95));
            }
        };
    };

    // Helper to generate a mask of the face skin (excluding eyes and mouth)
    const createSkinMask = (ctx, landmarks, w, h) => {
        ctx.beginPath();
        // Outline the outer face boundary
        FACE_OUTLINE.forEach((index, i) => {
            const pt = landmarks[index];
            const x = pt.x * w;
            const y = pt.y * h;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();

        // Punch out the left eye
        ctx.moveTo(landmarks[LEFT_EYE[0]].x * w, landmarks[LEFT_EYE[0]].y * h);
        for (let i = 1; i < LEFT_EYE.length; i++) {
            ctx.lineTo(landmarks[LEFT_EYE[i]].x * w, landmarks[LEFT_EYE[i]].y * h);
        }
        ctx.closePath();

        // Punch out the right eye
        ctx.moveTo(landmarks[RIGHT_EYE[0]].x * w, landmarks[RIGHT_EYE[0]].y * h);
        for (let i = 1; i < RIGHT_EYE.length; i++) {
            ctx.lineTo(landmarks[RIGHT_EYE[i]].x * w, landmarks[RIGHT_EYE[i]].y * h);
        }
        ctx.closePath();

        // Punch out the outer lips
        ctx.moveTo(landmarks[OUTER_LIPS[0]].x * w, landmarks[OUTER_LIPS[0]].y * h);
        for (let i = 1; i < OUTER_LIPS.length; i++) {
            ctx.lineTo(landmarks[OUTER_LIPS[i]].x * w, landmarks[OUTER_LIPS[i]].y * h);
        }
        ctx.closePath();
    };

    // 1. Skin Glow Effect (✨)
    const applySkinGlow = (ctx, landmarks, w, h, alpha) => {
        ctx.save();
        
        // Clip to skin region
        ctx.beginPath();
        createSkinMask(ctx, landmarks, w, h);
        ctx.clip();

        // Create glowing radial overlay centered at the nose bridge (landmark 168)
        const noseBridge = landmarks[168];
        const cx = noseBridge.x * w;
        const cy = noseBridge.y * h;
        const radius = w * 0.8;

        const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
        glowGrad.addColorStop(0, `rgba(255, 230, 200, ${alpha * 0.28})`); // Soft golden center
        glowGrad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.12})`);
        glowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = glowGrad;
        ctx.globalCompositeOperation = 'screen'; // Screen blend mode for light glow
        ctx.fillRect(0, 0, w, h);

        ctx.restore();
    };

    // 2. Lip Tint & Volume Preview (💋)
    const applyLipEnhancement = (ctx, landmarks, w, h, alpha) => {
        ctx.save();

        // Lip outline path
        ctx.beginPath();
        OUTER_LIPS.forEach((index, i) => {
            const pt = landmarks[index];
            const x = pt.x * w;
            const y = pt.y * h;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();

        // Render lip tint overlay
        ctx.fillStyle = `rgba(224, 45, 93, ${alpha * 0.35})`; // Soft rose pigment
        ctx.globalCompositeOperation = 'multiply'; // Blends pigments with natural shading
        ctx.fill();

        // Add soft highlights to simulate moisture / volume
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
        
        // Draw volume reflection line on lower lip
        const lowerCenter = landmarks[17];
        const lowerLeft = landmarks[91];
        const lowerRight = landmarks[321];
        
        ctx.beginPath();
        ctx.moveTo(lowerLeft.x * w, lowerLeft.y * h);
        ctx.quadraticCurveTo(lowerCenter.x * w, (lowerCenter.y + 0.005) * h, lowerRight.x * w, lowerRight.y * h);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.4})`;
        ctx.stroke();

        ctx.restore();
    };

    // 3. Cheek Contouring & Blush (😊)
    const applyCheekEnhancement = (ctx, landmarks, w, h, alpha) => {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        // Left Cheek Center (approx 117) and Right Cheek Center (approx 347)
        const leftCheek = landmarks[117];
        const rightCheek = landmarks[347];

        const r = w * 0.09; // Blush radius

        // Draw Left Cheek Blush
        const lx = leftCheek.x * w;
        const ly = leftCheek.y * h;
        const leftGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
        leftGrad.addColorStop(0, `rgba(235, 130, 110, ${alpha * 0.22})`); // Soft peach color
        leftGrad.addColorStop(0.5, `rgba(235, 130, 110, ${alpha * 0.08})`);
        leftGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.beginPath();
        ctx.arc(lx, ly, r, 0, 2 * Math.PI);
        ctx.fillStyle = leftGrad;
        ctx.fill();

        // Draw Right Cheek Blush
        const rx = rightCheek.x * w;
        const ry = rightCheek.y * h;
        const rightGrad = ctx.createRadialGradient(rx, ry, 0, rx, ry, r);
        rightGrad.addColorStop(0, `rgba(235, 130, 110, ${alpha * 0.22})`);
        rightGrad.addColorStop(0.5, `rgba(235, 130, 110, ${alpha * 0.08})`);
        rightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.beginPath();
        ctx.arc(rx, ry, r, 0, 2 * Math.PI);
        ctx.fillStyle = rightGrad;
        ctx.fill();

        ctx.restore();
    };

    // 4. Under-Eye Brightening (👁️)
    const applyUnderEyeBrightening = (ctx, landmarks, w, h, alpha) => {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        // Left under-eye area (approx below eye bag 101/118)
        const leftEyeBag = landmarks[101];
        const lx = leftEyeBag.x * w;
        const ly = leftEyeBag.y * h;
        
        // Right under-eye area (approx below eye bag 330/347)
        const rightEyeBag = landmarks[330];
        const rx = rightEyeBag.x * w;
        const ry = rightEyeBag.y * h;

        const rxRadius = w * 0.06;
        const ryRadius = h * 0.035;

        // Draw Left Brightener
        const leftGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, rxRadius);
        leftGrad.addColorStop(0, `rgba(255, 250, 230, ${alpha * 0.35})`); // Whitish gold brightener
        leftGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.beginPath();
        ctx.ellipse(lx, ly, rxRadius, ryRadius, Math.PI / 12, 0, 2 * Math.PI);
        ctx.fillStyle = leftGrad;
        ctx.fill();

        // Draw Right Brightener
        const rightGrad = ctx.createRadialGradient(rx, ry, 0, rx, ry, rxRadius);
        rightGrad.addColorStop(0, `rgba(255, 250, 230, ${alpha * 0.35})`);
        rightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.beginPath();
        ctx.ellipse(rx, ry, rxRadius, ryRadius, -Math.PI / 12, 0, 2 * Math.PI);
        ctx.fillStyle = rightGrad;
        ctx.fill();

        ctx.restore();
    };

    // 5. Skin Tone & Evenness (🧴)
    const applySkinEvenness = (ctx, landmarks, w, h, baseImage, alpha) => {
        ctx.save();

        // Clip to skin region
        ctx.beginPath();
        createSkinMask(ctx, landmarks, w, h);
        ctx.clip();

        // Create a temporary canvas to apply a soft blur and blend it back.
        // This is a bilateral-like filter approximation in Canvas 2D
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = w;
        tempCanvas.height = h;
        const tempCtx = tempCanvas.getContext('2d');
        
        // Draw base image to temp canvas
        tempCtx.drawImage(baseImage, 0, 0);

        // Apply a soft blur and slight brightness adjustment
        tempCtx.filter = 'blur(4px) brightness(1.02)';
        tempCtx.drawImage(tempCanvas, 0, 0);

        // Blend blurred skin back onto the original context
        ctx.globalAlpha = alpha * 0.65; // Max blending opacity
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(tempCanvas, 0, 0);

        ctx.restore();
    };

    return (
        <canvas 
            ref={canvasRef} 
            className="hidden" 
        />
    );
}
