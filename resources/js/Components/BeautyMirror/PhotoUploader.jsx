import React, { useState } from 'react';

export default function PhotoUploader({ onPhotoLoaded, primaryColor = '#be185d' }) {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        processFile(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        processFile(file);
    };

    const processFile = (file) => {
        if (!file) return;

        // Validate file type
        if (!file.type.match('image.*')) {
            alert('يرجى تحميل ملف صورة صالح (JPG, PNG, WEBP)');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('حجم الصورة كبير جداً، الحد الأقصى المسموح به هو 5 ميجابايت');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            if (e.target.result) {
                onPhotoLoaded(e.target.result);
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-full max-w-md mx-auto py-12 px-6 rounded-3xl border-2 border-dashed transition-all duration-300 text-center flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 ${
                isDragOver 
                    ? 'border-solid bg-slate-100/50 scale-[1.01]' 
                    : 'border-slate-200 hover:border-slate-300'
            }`}
            onClick={() => document.getElementById('photo-upload-input').click()}
        >
            <input
                id="photo-upload-input"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
            />
            
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-3xl mb-4 text-slate-500 shadow-inner">
                📁
            </div>

            <h3 className="text-base font-black text-slate-800 mb-1">
                اسحبي وأفلتي صورتك هنا
            </h3>
            <p className="text-slate-400 text-xs font-semibold mb-4">
                أو اضغطي هنا لتصفح الملفات من جهازك
            </p>

            <span 
                className="px-5 py-2.5 rounded-xl text-white font-black text-xs shadow-md transition-all hover:scale-102"
                style={{ backgroundColor: primaryColor }}
            >
                اختيار صورة
            </span>

            <p className="text-[10px] text-slate-400 font-semibold mt-4">
                صيغ الملفات المعتمدة: JPG, PNG, WEBP (بحد أقصى 5 ميجابايت)
            </p>
        </div>
    );
}
