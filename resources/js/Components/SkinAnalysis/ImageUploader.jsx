import React, { useRef, useState } from 'react';

export default function ImageUploader({ onFileSelected, onCancel, primaryColor = '#d946ef' }) {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFile = (file) => {
        if (!file || !file.type.startsWith('image/')) {
            alert('يرجى اختيار ملف صورة صالح (JPEG, PNG, WEBP).');
            return;
        }
        if (file.size > 12 * 1024 * 1024) {
            alert('حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 12 ميجابايت.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                onFileSelected(img, e.target.result);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="space-y-6 text-center dir-rtl">
            <h3 className="text-xl font-black text-slate-900">
                اختيار صورة للوجه 🖼️
            </h3>

            <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.[0]) {
                        handleFile(e.dataTransfer.files[0]);
                    }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`p-8 md:p-12 rounded-3xl border-3 border-dashed cursor-pointer transition-all duration-300 ${
                    isDragging ? 'border-pink-500 bg-pink-50/50 scale-[1.01]' : 'border-slate-300 hover:border-pink-400 bg-slate-50/50 hover:bg-pink-50/20'
                }`}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                />

                <div className="space-y-4">
                    <span className="text-5xl block">📥</span>
                    <div className="space-y-1">
                        <p className="text-base font-black text-slate-800">
                            اسحبي الصورة وأسقطيها هنا، أو انقري للاختيار من الجهاز
                        </p>
                        <p className="text-xs text-slate-500 font-medium">
                            صورة شخصية أمامية للوجه بإضاءة جيدة بدون فلاتر (JPG, PNG)
                        </p>
                    </div>
                </div>
            </div>

            <button
                onClick={onCancel}
                className="text-xs font-bold text-slate-500 hover:text-slate-700 underline"
            >
                رجوع للخلف
            </button>
        </div>
    );
}
