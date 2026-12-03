import React, { useState, useRef, useEffect } from 'react';

export default function BeforeAfterSlider({ beforeImg, afterImg, primaryColor = '#be185d' }) {
    const [sliderVal, setSliderVal] = useState(50);
    const containerRef = useRef(null);
    const isDragging = useRef(false);

    // Mouse/Touch Drag Event Handlers
    const handleMove = (clientX) => {
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const x = clientX - rect.left;
        const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
        setSliderVal(Math.round(pct));
    };

    const handleMouseDown = () => {
        isDragging.current = true;
    };

    const handleMouseMove = (e) => {
        if (!isDragging.current) return;
        handleMove(e.clientX);
    };

    const handleTouchMove = (e) => {
        if (e.touches.length === 0) return;
        handleMove(e.touches[0].clientX);
    };

    useEffect(() => {
        const handleMouseUp = () => {
            isDragging.current = false;
        };
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('touchend', handleMouseUp);
        
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchend', handleMouseUp);
        };
    }, []);

    return (
        <div className="flex flex-col items-center space-y-4 w-full">
            <div 
                ref={containerRef}
                className="relative w-full max-w-[300px] aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border-4 border-slate-900/60 select-none cursor-ew-resize"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onTouchMove={handleTouchMove}
            >
                {/* Before Image (Bottom Layer) */}
                <img 
                    src={beforeImg} 
                    className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none" 
                    alt="Original" 
                />
                
                {/* After Image (Top Layer - Clipped) */}
                <img 
                    src={afterImg} 
                    className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none" 
                    style={{ clipPath: `polygon(0 0, ${sliderVal}% 0, ${sliderVal}% 100%, 0 100%)` }}
                    alt="Simulated" 
                />

                {/* Draggable Divider Bar */}
                <div 
                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-md select-none pointer-events-none" 
                    style={{ left: `${sliderVal}%` }}
                >
                    <div 
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border-2 flex items-center justify-center text-slate-800 text-[10px] shadow-lg font-black" 
                        style={{ borderColor: primaryColor }}
                    >
                        ↔
                    </div>
                </div>

                {/* Labels */}
                <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                    قبل
                </span>
                <span className="absolute bottom-3 left-3 bg-emerald-500/80 backdrop-blur-sm text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                    المحاكاة
                </span>
            </div>

            {/* Slider Control (Accessibility/Tapping) */}
            <div className="w-full max-w-[300px] flex items-center gap-3 px-2">
                <span className="text-[10px] text-slate-400 font-bold">قبل</span>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={sliderVal} 
                    onChange={(e) => setSliderVal(parseInt(e.target.value))}
                    className="flex-grow h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-pink-600"
                    style={{ accentColor: primaryColor }}
                />
                <span className="text-[10px] text-emerald-500 font-bold">بعد</span>
            </div>
        </div>
    );
}
