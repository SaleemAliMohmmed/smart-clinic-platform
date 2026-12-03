import React, { useState, useEffect, useRef } from 'react';
import ClinicLayout from '@/Layouts/ClinicLayout';
import { Head, usePage, Link } from '@inertiajs/react';
import axios from 'axios';
import HomeEmbeddedQuizSection from '@/Components/DentalHealthQuiz/HomeEmbeddedQuizSection';
import HomeDentalMarketingSection from '@/Components/DentalHealthQuiz/HomeDentalMarketingSection';
import HomeEmbeddedBeautyMirrorSection from '@/Components/BeautyMirror/HomeEmbeddedBeautyMirrorSection';
import HomeEmbeddedWomensHealthSection from '@/Components/WomensHealth/HomeEmbeddedWomensHealthSection';
import HomeEmbeddedSkinAnalysisSection from '@/Components/SkinAnalysis/HomeEmbeddedSkinAnalysisSection';
import DoctorAIChatDrawer from '@/Components/DoctorAI/DoctorAIChatDrawer';

// Dynamic Service Image Helper
const getServiceImage = (title) => {
    const t = (title || '').toLowerCase();
    if (t.includes('سونار') || t.includes('أشعة') || t.includes('تصوير')) {
        return 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80';
    }
    if (t.includes('وراث') || t.includes('جين') || t.includes('مختبر') || t.includes('فحص')) {
        return 'https://images.unsplash.com/photo-1579154204601-01588f351167?auto=format&fit=crop&w=600&q=80';
    }
    if (t.includes('تجميل') || t.includes('جلد') || t.includes('ليزر') || t.includes('تجميل نسائي')) {
        return 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80';
    }
    if (t.includes('عقم') || t.includes('أنابيب') || t.includes('تلقيح') || t.includes('حقن') || t.includes('خصوبة') || t.includes('إنجاب')) {
        return 'https://images.unsplash.com/photo-1584515901407-4b65315b97bb?auto=format&fit=crop&w=600&q=80';
    }
    if (t.includes('أسنان') || t.includes('تقويم') || t.includes('ابتسامة') || t.includes('زراعة أسنان')) {
        return 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=600&q=80';
    }
    if (t.includes('عمليات') || t.includes('تخدير') || t.includes('جراح') || t.includes('منظار') || t.includes('مناظير')) {
        return 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80';
};

// Curated High-Quality Doctor Portraits with Gender Recognition
const getDoctorImage = (name = '') => {
    const maleDoctors = [
        'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80'
    ];
    const femaleDoctors = [
        'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1622960210965-7e990013d5cc?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&w=400&q=80'
    ];

    const isFemale = /دكتورة|دينا|إيمان|هناء|سارة|منار|داليا|فرح|نادية|صفية|نورة|منى|فاطمة|مريم|أسماء|هند|دعاء/i.test(name);

    if (isFemale) {
        return femaleDoctors[Math.abs(name.length) % femaleDoctors.length];
    }
    return maleDoctors[Math.abs(name.length) % maleDoctors.length];
};

const getDoctorPhoto = (member) => {
    if (!member) return '/images/doctor-placeholder.jpg';
    const rawPath = member.photo_path || member.image_path;
    if (rawPath) {
        return rawPath.startsWith('http') || rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    }
    return getDoctorImage(member.name);
};

export default function Home({ 
    services = [], 
    teamMembers = [], 
    doctors = [], 
    branches = [],
    dentalHealthQuiz, 
    dentalHealthQuizSession, 
    dentalHealthQuizQuestions = [] 
}) {
    const { clinic } = usePage().props;
    const clinicName = clinic?.name || 'العيادة';
    const primaryColor = clinic?.primary_color || '#6c4d9c';
    const secondaryColor = clinic?.secondary_color || '#dca72a';

    const [selectedDoctorForAi, setSelectedDoctorForAi] = useState(null);
    const [isDoctorDrawerOpen, setIsDoctorDrawerOpen] = useState(false);

    const handleSelectDoctorForAi = (doc) => {
        setSelectedDoctorForAi({ ...doc, clinic });
        setIsDoctorDrawerOpen(true);
    };

    const hexToRgba = (hex, alpha) => {
        if (!hex) return `rgba(108,77,156,${alpha})`;
        const c = hex.replace('#', '');
        const r = parseInt(c.substring(0, 2), 16) || 108;
        const g = parseInt(c.substring(2, 4), 16) || 77;
        const b = parseInt(c.substring(4, 6), 16) || 156;
        return `rgba(${r},${g},${b},${alpha})`;
    };

    // Style properties to supply dynamic colors
    const themeStyles = {
        '--primary-color': primaryColor,
        '--secondary-color': secondaryColor,
        '--primary-rgb': clinic?.primary_rgb || '108, 77, 156',
        '--secondary-rgb': clinic?.secondary_rgb || '220, 167, 42',
    };

    // Typewriter effect for the clinic name badge
    const [typedName, setTypedName] = useState('');

    useEffect(() => {
        let isMounted = true;
        let index = 0;
        let currentText = '';
        let isDeleting = false;
        let timer = null;

        const tick = () => {
            if (!isMounted) return;
            const fullText = clinicName;
            
            if (!isDeleting) {
                currentText = fullText.substring(0, index + 1);
                setTypedName(currentText);
                index++;

                if (index === fullText.length) {
                    isDeleting = true;
                    timer = setTimeout(tick, 2500);
                    return;
                }
                timer = setTimeout(tick, 140);
            } else {
                currentText = fullText.substring(0, index - 1);
                setTypedName(currentText);
                index--;

                if (index === 0) {
                    isDeleting = false;
                    timer = setTimeout(tick, 1000);
                    return;
                }
                timer = setTimeout(tick, 70);
            }
        };

        tick();

        return () => {
            isMounted = false;
            if (timer) clearTimeout(timer);
        };
    }, [clinicName]);

    // Doctor filter state
    const [activeCategory, setActiveCategory] = useState('الكل');

    // Unified Doctors List from DB
    const allDoctorsList = (doctors && doctors.length > 0) ? doctors : teamMembers;

    // Dynamic doctor categories based on available doctors
    const categories = ['الكل'];
    const hasIVF = allDoctorsList.some(m => m.specialty?.includes('عقم') || m.specialty?.includes('أنابيب') || m.specialty?.includes('إنجاب') || m.specialty?.includes('انجاب'));
    const hasGynecology = allDoctorsList.some(m => m.specialty?.includes('نساء') || m.specialty?.includes('توليد'));
    const hasCosmetic = allDoctorsList.some(m => m.specialty?.includes('تجميل') || m.specialty?.includes('جلدية') || m.specialty?.includes('مناظير'));
    const hasDental = allDoctorsList.some(m => m.specialty?.includes('أسنان') || m.specialty?.includes('تقويم') || m.specialty?.includes('زراعة'));

    if (hasIVF) categories.push('عقم وتلقيح صناعي');
    if (hasGynecology) categories.push('نساء وتوليد');
    if (hasCosmetic) categories.push('جلدية وتجميل');
    if (hasDental) categories.push('طب وزراعة الأسنان');

    // Doctor filter logic
    const filteredMembers = allDoctorsList.filter(member => {
        if (activeCategory === 'الكل') return true;
        const spec = member.specialty || '';
        if (activeCategory === 'عقم وتلقيح صناعي') {
            return spec.includes('عقم') || spec.includes('أنابيب') || spec.includes('انجاب') || spec.includes('إنجاب');
        }
        if (activeCategory === 'نساء وتوليد') {
            return spec.includes('نساء') || spec.includes('توليد');
        }
        if (activeCategory === 'جلدية وتجميل') {
            return spec.includes('تجميل') || spec.includes('جلد') || spec.includes('مناظير') || spec.includes('شعر') || spec.includes('حقن') || spec.includes('ليزر') || spec.includes('بشرة') || spec.includes('فيلر') || spec.includes('بوتوكس') || spec.includes('جراحة');
        }
        if (activeCategory === 'طب وزراعة الأسنان') {
            return spec.includes('أسنان') || spec.includes('تقويم') || spec.includes('زراعة');
        }
        return true;
    });

    // ══════════════════════════════════════
    // INTERACTIVE BEAUTY QUIZ STATE
    // ══════════════════════════════════════
    const [quizStep, setQuizStep] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState({ q1: '', q2: '', q3: '', q4: '', q5: '' });
    const [leadName, setLeadName] = useState('');
    const [leadPhone, setLeadPhone] = useState('');
    const [quizSubmitting, setQuizSubmitting] = useState(false);
    const [quizResultData, setQuizResultData] = useState(null);

    const quizQuestions = [
        {
            key: 'q1',
            question: 'ما هو هدفك التجميلي الأساسي؟',
            options: [
                { key: 'a', label: 'إخفاء الخطوط والتجاعيد وعلامات السن', icon: '✨' },
                { key: 'b', label: 'تحديد الشفاه والوجه وإضافة امتلاء جذاب', icon: '💋' },
                { key: 'c', label: 'علاج التصبغات وحب الشباب وتوحيد لون البشرة', icon: '☀️' },
                { key: 'd', label: 'عناية عميقة وترطيب وتغذية البشرة المتعبة', icon: '💧' }
            ]
        },
        {
            key: 'q2',
            question: 'هل تعاني بشرتك من مشاكل في الملمس أم ملامح الوجه؟',
            options: [
                { key: 'a', label: 'مشاكل في ملمس ونقاء البشرة (حبوب، جفاف، مسام واسعة)', icon: '🧴' },
                { key: 'b', label: 'رغبة في تحديد وتناسق الملامح (شفايف، خدود، خط الفك)', icon: '📐' },
                { key: 'c', label: 'أعاني من كليهما وأريد علاجاً متكاملاً', icon: '🧬' }
            ]
        },
        {
            key: 'q3',
            question: 'ما نوع النتيجة التجميلية التي تفضلينها؟',
            options: [
                { key: 'a', label: 'نتيجة طبيعية جداً تعطي نضارة خفية دون تغيير الملامح', icon: '🌸' },
                { key: 'b', label: 'تحديد واضح ونحت جذاب يبرز الملامح بشكل رائع', icon: '💄' }
            ]
        },
        {
            key: 'q4',
            question: 'ما هي طبيعة بشرتك في الوقت الحالي؟',
            options: [
                { key: 'a', label: 'جافة جداً، حساسة، وبها قشور أو احمرار خفيف', icon: '🌵' },
                { key: 'b', label: 'دهنية أو مختلطة، تعاني من لمعان مفرط وبثور سوداء', icon: '🍊' },
                { key: 'c', label: 'عادية أو ناضجة، بدأت تظهر عليها الخطوط الدقيقة والتعب', icon: '⏳' }
            ]
        },
        {
            key: 'q5',
            question: 'هل سبق لكِ القيام بأي إجراءات تجميلية في عيادة من قبل؟',
            options: [
                { key: 'a', label: 'نعم، معتادة على البوتوكس، الفيلر، أو جلسات الليزر', icon: '💉' },
                { key: 'b', label: 'لا، ستكون هذه أول تجربة لي في عالم التجميل', icon: '🎈' }
            ]
        }
    ];

    const calculateQuizResult = (answers) => {
        const { q1, q2, q3 } = answers;
        if (q1 === 'b' || q2 === 'b' || q3 === 'b') {
            return {
                title: 'شد وتحديد ملامح الوجه الفاخر (Sculpt & Contour)',
                description: 'أنتِ مهتمة بتحديد معالم الوجه وإبراز جمال الملامح الطبيعي للحصول على مظهر أكثر شباباً وجاذبية.',
                procedures: [
                    { title: 'فيلر لتكبير وتحديد الشفاه (Premium Lip Filler)', desc: 'تعبئة الشفتين بمواد آمنة للحصول على حجم متناسق ومظهر ناعم.' },
                    { title: 'حقن بوتوكس للخطوط التعبيرية (Botox)', desc: 'إرخاء العضلات المسؤولة عن تجاعيد الجبهة وحول العينين لإطلالة مشرقة.' },
                    { title: 'تحديد الفك والوجنتين (Texas & Cheek Contour)', desc: 'نحت خط الفك وإبراز الخدود للحصول على مظهر جانبي متناسق.' }
                ]
            };
        } else if (q1 === 'c' || q2 === 'a') {
            return {
                title: 'تصفية وتوحيد لون البشرة ونقائها (Skin Glow & Radiance)',
                description: 'بشرتك تحتاج لعناية خاصة بالتصبغات وآثار الحبوب واستعادة الحيوية والإشراق الطبيعي.',
                procedures: [
                    { title: 'تقشير بارد لعلاج التصبغات (Cold Peel)', desc: 'تقشير طبي آمن لتفتيح البقع الداكنة وتوحيد لون الوجه.' },
                    { title: 'جلسة تنظيف عميق طبي (HydraFacial MD)', desc: 'تنظيف المسام بعمق وإزالة الخلايا الميتة وضخ السيروم المغذي.' },
                    { title: 'ليزر كربوني لنضارة فورية (Carbon Laser)', desc: 'علاج فعال لتقليص حجم المسام وتحفيز الكولاجين لإطلالة ناعمة.' }
                ]
            };
        } else {
            return {
                title: 'تغذية وتنشيط الكولاجين الطبيعي (Nourish & Hydrate)',
                description: 'بشرتك بحاجة إلى جرعة مكثفة من الترطيب العميق والفيتامينات لاستعادة مرونتها ونضارتها.',
                procedures: [
                    { title: 'جلسة ديرمابن مع الميزوثيرابي (Dermapen + Meso)', desc: 'تحفيز خلايا البشرة السطحية مع إدخال الفيتامينات والهايلورونيك أسيد.' },
                    { title: 'حقن البلازما الغنية بالصفائح (PRP Therapy)', desc: 'تنشيط الخلايا الطبيعية من دمك لتجديد حيوية ونضارة الوجه.' },
                    { title: 'استشارة طبيب جلدية مخصصة', desc: 'تصميم روتين يومي متكامل يتناسب مع طبيعة بشرتك الحساسة.' }
                ]
            };
        }
    };

    const handleAnswerSelect = (stepKey, optionKey) => {
        const updatedAnswers = { ...quizAnswers, [stepKey]: optionKey };
        setQuizAnswers(updatedAnswers);
        
        const nextStep = quizStep + 1;
        if (nextStep <= 5) {
            setQuizStep(nextStep);
        } else {
            const result = calculateQuizResult(updatedAnswers);
            setQuizResultData(result);
            setQuizStep(6);
        }
    };

    const handleQuizSubmit = (e) => {
        e.preventDefault();
        if (!leadName || !leadPhone) {
            alert('يرجى تعبئة الاسم ورقم الجوال لتلقي خطتك المجانية');
            return;
        }

        setQuizSubmitting(true);
        axios.post('/leads', {
            clinic_id: clinic.id,
            name: leadName,
            phone: leadPhone,
            lead_type: 'beauty_quiz',
            data: { answers: quizAnswers, result: quizResultData }
        })
        .then(res => {
            setQuizSubmitting(false);
            if (res.data.success) {
                setQuizStep(7);
            }
        })
        .catch(err => {
            setQuizSubmitting(false);
            console.error(err);
            alert('حدث خطأ أثناء حفظ بياناتك، يرجى المحاولة مرة أخرى.');
        });
    };

    const resetQuiz = () => {
        setQuizStep(0);
        setQuizAnswers({ q1: '', q2: '', q3: '', q4: '', q5: '' });
        setLeadName('');
        setLeadPhone('');
        setQuizResultData(null);
    };

    // Carousel Scroll Helpers
    const doctorsScrollRef = useRef(null);
    const scrollDoctors = (direction) => {
        if (doctorsScrollRef.current) {
            const { clientWidth } = doctorsScrollRef.current;
            const scrollAmount = clientWidth * 0.75;
            doctorsScrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    const getLink = (path) => {
        const slug = clinic?.slug || 'default';
        return `/${slug}${path === '/' ? '' : path}`;
    };

    return (
        <ClinicLayout>
            <Head title={`الرئيسية - ${clinicName}`} />

            <div style={themeStyles} className="w-full relative overflow-hidden bg-slate-50 font-sans">

                {/* ══════════════════════════════════════
                    1. HERO SECTION (ULTRA-MODERN GLASSMISM)
                ══════════════════════════════════════ */}
                <section className="relative py-16 md:py-24 overflow-hidden border-b border-slate-200/50" style={{
                    background: `radial-gradient(ellipse at 80% 20%, ${hexToRgba(primaryColor, '0.12')} 0%, #ffffff 60%, ${hexToRgba(secondaryColor, '0.08')} 100%)`
                }}>
                    {/* Glowing Mesh Blobs */}
                    <div className="absolute top-10 right-10 w-[550px] h-[550px] rounded-full blur-[100px] -z-10 pointer-events-none opacity-50"
                         style={{ background: `radial-gradient(circle, ${hexToRgba(primaryColor, '0.25')} 0%, transparent 75%)` }} />
                    <div className="absolute -bottom-20 -left-10 w-[500px] h-[500px] rounded-full blur-[100px] -z-10 pointer-events-none opacity-40"
                         style={{ background: `radial-gradient(circle, ${hexToRgba(secondaryColor, '0.20')} 0%, transparent 75%)` }} />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                            
                            {/* Hero Text Content (Right side in RTL) */}
                            <div className="lg:col-span-7 space-y-6 text-right">
                                
                                {/* Dynamic Typewriter Badge */}
                                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full text-xs md:text-sm font-black border shadow-sm backdrop-blur-md"
                                     style={{
                                         backgroundColor: hexToRgba(primaryColor, '0.08'),
                                         borderColor: hexToRgba(primaryColor, '0.20'),
                                         color: primaryColor
                                     }}>
                                    <span className="relative flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: secondaryColor }} />
                                        <span className="relative inline-flex rounded-full h-3 w-3" style={{ backgroundColor: secondaryColor }} />
                                    </span>
                                    <span>مرحباً بكم في مجمع <strong className="font-extrabold">{typedName}</strong></span>
                                    <span className="animate-pulse text-amber-500 font-bold">|</span>
                                </div>

                                {/* Main Headline */}
                                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-relaxed md:leading-[1.65] py-2 tracking-tight whitespace-pre-line">
                                    {clinic?.hero_title ? (
                                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary-color)] via-purple-700 to-[var(--secondary-color)]">
                                            {clinic.hero_title}
                                        </span>
                                    ) : (
                                        <>
                                            رعاية متكاملة <br />
                                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary-color)] via-purple-700 to-[var(--secondary-color)]">
                                                بمفهوم عصري متميز
                                            </span>
                                        </>
                                    )}
                                </h1>

                                <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-2xl font-medium">
                                    {clinic?.hero_subtitle ? clinic.hero_subtitle : (
                                        clinic?.slug === 'bloom-womens-health' 
                                            ? 'يقدم مركز بلوم لصحة المرأة خدمات متميزة وخبرة طبية تتجاوز 24 عاماً في علاج العقم وتأخر الحمل وأطفال الأنابيب تحت إشراف نخبة من كبار الأطباء والاستشاريين بجدة.' 
                                            : `نحن في مجمع ${clinicName} نبتكر أحدث معايير الجودة الطبية والتقنيات التجميلية والعلاجية المتقدمة لتقديم أفضل تجربة رعاية صحية لك ولعائلتك.`
                                    )}
                                </p>

                                {/* Action Buttons */}
                                <div className="flex flex-wrap items-center gap-4 pt-2 justify-start">
                                    <Link 
                                        href={getLink('/contact')}
                                        className="relative group overflow-hidden px-8 py-4 rounded-2xl text-white font-black text-sm transition-all duration-300 hover:scale-105 shadow-xl flex items-center gap-2.5"
                                        style={{ 
                                            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, 
                                            boxShadow: `0 10px 30px ${hexToRgba(primaryColor, '0.40')}` 
                                        }}
                                    >
                                        <span className="absolute top-0 right-0 w-12 h-full bg-white/20 transform -skew-x-12 -translate-x-32 group-hover:translate-x-48 transition-transform duration-1000" />
                                        <span>احجز موعدك الآن</span>
                                        <span className="text-lg">✦</span>
                                    </Link>

                                    {teamMembers.length > 0 && (
                                        <button 
                                            type="button"
                                            onClick={() => handleSelectDoctorForAi(teamMembers[0])}
                                            className="px-7 py-4 rounded-2xl font-black text-sm transition-all duration-300 hover:scale-105 border-2 flex items-center gap-2.5 bg-white/90 backdrop-blur-md shadow-md hover:bg-slate-50"
                                            style={{ borderColor: primaryColor, color: primaryColor }}
                                        >
                                            <span className="text-base animate-pulse">🤖</span>
                                            <span>استشر الطبيب الذكي 24/7</span>
                                        </button>
                                    )}
                                </div>

                                {/* Live Stat Badges Grid */}
                                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/60 max-w-xl">
                                    <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-100 shadow-sm text-right">
                                        <p className="text-lg md:text-2xl font-black text-slate-900">+١٥,٠٠٠</p>
                                        <p className="text-[11px] font-bold text-slate-500">حالة ناجحة 🌟</p>
                                    </div>
                                    <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-100 shadow-sm text-right">
                                        <p className="text-lg md:text-2xl font-black text-slate-900">٤.٩ / ٥</p>
                                        <p className="text-[11px] font-bold text-slate-500">تقييم المرضى ⭐</p>
                                    </div>
                                    <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-100 shadow-sm text-right">
                                        <p className="text-lg md:text-2xl font-black text-slate-900">١٠٠٪</p>
                                        <p className="text-[11px] font-bold text-slate-500">خصوصية ورعاية 🔒</p>
                                    </div>
                                </div>

                            </div>

                            {/* Hero Interactive Card & Visual Showcase (Left side in RTL) */}
                            <div className="lg:col-span-5 relative flex justify-center">
                                <div className="relative w-full max-w-md bg-white/70 backdrop-blur-xl p-6 rounded-3xl shadow-2xl border border-white/60 space-y-6">
                                    
                                    {/* Main Showcase Image */}
                                    <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-inner border border-slate-100 group">
                                        <img 
                                            src={clinic?.hero_image_path ? (clinic.hero_image_path.startsWith('/') ? clinic.hero_image_path : '/' + clinic.hero_image_path) : "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80"} 
                                            alt={clinicName} 
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80";
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                                        
                                        {/* Facility Badge */}
                                        <div className="absolute bottom-3 right-3 left-3 flex justify-between items-center text-white">
                                            <div>
                                                <p className="text-xs font-black text-white">مركز متكامل ومجهز بالكامل</p>
                                                <p className="text-[10px] text-white/80 font-bold">أحدث تقنيات التشخيص والعلاج</p>
                                            </div>
                                            <span className="px-3 py-1 rounded-full bg-emerald-500/90 backdrop-blur-md text-[10px] font-black">
                                                مفتوح الآن 🟢
                                            </span>
                                        </div>
                                    </div>

                                    {/* Top Doctor Featured Banner Widget */}
                                    {teamMembers.length > 0 && (
                                        <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-100 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-400 shrink-0 shadow">
                                                    <img 
                                                        src={teamMembers[0].image_path ? `/${teamMembers[0].image_path}` : getDoctorImage(teamMembers[0].name)} 
                                                        alt={teamMembers[0].name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="text-right">
                                                    <div className="flex items-center gap-1.5">
                                                        <h4 className="font-black text-xs md:text-sm text-slate-900">{teamMembers[0].name}</h4>
                                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                                    </div>
                                                    <p className="text-[10px] font-bold text-slate-500">{teamMembers[0].specialty}</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleSelectDoctorForAi(teamMembers[0])}
                                                className="px-3.5 py-2 rounded-xl text-white font-black text-[11px] transition-all hover:scale-105 shadow shrink-0"
                                                style={{ backgroundColor: primaryColor }}
                                            >
                                                محادثة فورية 🤖
                                            </button>
                                        </div>
                                    )}

                                </div>
                            </div>

                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    2. DOCTORS / COMPETENCIES SECTION
                ══════════════════════════════════════ */}
                {allDoctorsList && allDoctorsList.length > 0 && (
                    <section className="py-20 bg-white relative overflow-hidden">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            
                            {/* Section Header */}
                            <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
                                <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm uppercase tracking-wider"
                                      style={{
                                          backgroundColor: hexToRgba(secondaryColor, '0.10'),
                                          borderColor: hexToRgba(secondaryColor, '0.25'),
                                          color: secondaryColor
                                      }}>
                                    كفاءات طبية عالمية 👨‍⚕️👩‍⚕️
                                </span>
                                <h2 className="text-3xl md:text-4xl font-black text-slate-900">نخبة من الأطباء والاستشاريين</h2>
                                <p className="text-slate-500 text-sm md:text-base font-medium">أطباؤنا يمتلكون أعلى الشهادات الدولية والخبرات السريرية المتقدمة لتقديم استشارات مخصصة ورعاية فائقة.</p>
                            </div>

                            {/* Specialty Filter Tabs */}
                            {categories.length > 1 && (
                                <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-12">
                                    {categories.map(category => {
                                        const active = activeCategory === category;
                                        return (
                                            <button
                                                key={category}
                                                onClick={() => setActiveCategory(category)}
                                                className="px-6 py-2.5 rounded-full text-xs md:text-sm font-black transition-all duration-300 shadow-sm border"
                                                style={active ? {
                                                    backgroundColor: primaryColor,
                                                    borderColor: primaryColor,
                                                    color: '#ffffff',
                                                    boxShadow: `0 6px 20px ${hexToRgba(primaryColor, '0.35')}`
                                                } : {
                                                    backgroundColor: '#f8fafc',
                                                    borderColor: '#e2e8f0',
                                                    color: '#475569'
                                                }}
                                            >
                                                {category}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Doctors List Viewport Carousel */}
                            <div className="relative group/carousel px-2">
                                
                                <style>{`
                                    .no-scrollbar::-webkit-scrollbar { display: none; }
                                `}</style>

                                {/* Carousel Navigation Buttons */}
                                {filteredMembers.length > 4 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => scrollDoctors('right')}
                                            className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white shadow-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:text-white hover:scale-110 transition-all focus:outline-none"
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = primaryColor}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                                        >
                                            <span className="text-xl font-bold">➔</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => scrollDoctors('left')}
                                            className="absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white shadow-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:text-white hover:scale-110 transition-all focus:outline-none"
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = primaryColor}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                                        >
                                            <span className="text-xl font-bold">←</span>
                                        </button>
                                    </>
                                )}

                                {/* Doctors List Grid */}
                                <div 
                                    ref={doctorsScrollRef}
                                    className="flex overflow-x-auto gap-6 pb-6 snap-x snap-mandatory scroll-smooth no-scrollbar"
                                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                                >
                                    {filteredMembers.map((member) => (
                                        <div 
                                            key={member.id}
                                            className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 snap-start group bg-slate-50/70 hover:bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col items-center text-center transition-all duration-300 hover:shadow-2xl hover:-translate-y-1.5 relative overflow-hidden"
                                        >
                                            {/* Top Accent Gradient */}
                                            <div className="absolute top-0 left-0 right-0 h-1.5 transition-all duration-300 group-hover:h-2"
                                                 style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})` }} />

                                            {/* Status Badge */}
                                            <div className="w-full flex justify-between items-center mb-3 text-[10px] font-black text-slate-500">
                                                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                                                    متاح اليوم
                                                </span>
                                                <span className="text-amber-500 font-bold">★ ٤.٩</span>
                                            </div>

                                            {/* Doctor Avatar Image */}
                                            <div className="relative w-28 h-28 rounded-full border-4 overflow-hidden mb-4 shadow-md transition-transform duration-300 group-hover:scale-105 shrink-0"
                                                 style={{ borderColor: hexToRgba(secondaryColor, '0.30') }}>
                                                <img 
                                                    src={getDoctorPhoto(member)} 
                                                    alt={member.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>

                                            {/* Name & Specialty */}
                                            <Link href={getLink(`/doctors/${member.id}`)} className="group/name">
                                                <h3 className="font-black text-lg text-slate-900 group-hover/name:text-[var(--primary-color)] transition-colors duration-200">
                                                    {member.name}
                                                </h3>
                                            </Link>
                                            
                                            <div className="flex flex-wrap items-center justify-center gap-1.5 my-2.5">
                                                <span className="text-[11px] font-black px-3.5 py-1 rounded-full border bg-white shadow-xs"
                                                      style={{ borderColor: hexToRgba(primaryColor, '0.15'), color: primaryColor }}>
                                                    {member.specialty}
                                                </span>
                                                {member.experience_years && (
                                                    <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shadow-xs flex items-center gap-1">
                                                        <span>✨</span>
                                                        <span>خبرة {member.experience_years} سنة</span>
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 font-medium flex-grow mb-4">
                                                {member.bio || 'استشاري متميز يمتلك خبرات واسعة وتقديم أفضل الحلول الطبية المعتمدة.'}
                                            </p>

                                            {/* Action Buttons */}
                                            <div className="w-full grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectDoctorForAi(member)}
                                                    className="py-2 px-3 rounded-xl text-[11px] font-black text-white transition-all shadow hover:scale-105 flex items-center justify-center gap-1"
                                                    style={{ backgroundColor: primaryColor }}
                                                >
                                                    <span>استشارة</span>
                                                    <span>🤖</span>
                                                </button>
                                                
                                                <Link 
                                                    href={getLink(`/doctors/${member.id}`)}
                                                    className="py-2 px-3 rounded-xl text-[11px] font-black border transition-all hover:bg-slate-100 flex items-center justify-center gap-1"
                                                    style={{ borderColor: primaryColor, color: primaryColor }}
                                                >
                                                    <span>حجز</span>
                                                    <span>📅</span>
                                                </Link>
                                            </div>

                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* ══════════════════════════════════════
                    AI BEAUTY MIRROR EMBEDDED SECTION (Photo Upload & Simulation)
                ══════════════════════════════════════ */}
                {(clinic?.marketing_services || []).includes('beauty_mirror') && (
                    <HomeEmbeddedBeautyMirrorSection clinic={clinic} />
                )}

                {/* ══════════════════════════════════════
                    AI SKIN ANALYSIS EMBEDDED SECTION (Beauty & Dermatology Clinics Only)
                ══════════════════════════════════════ */}
                {((clinic?.clinic_type === 'beauty' || clinic?.clinic_type === 'dermatology' || clinic?.clinic_type === 'aesthetic' || (clinic?.clinic_types || []).includes('beauty') || (clinic?.clinic_types || []).includes('dermatology') || (clinic?.clinic_types || []).includes('aesthetic')) && (clinic?.marketing_services || []).includes('ai_skin_analysis')) && (
                    <HomeEmbeddedSkinAnalysisSection clinic={clinic} services={services} doctors={doctors} />
                )}

                {/* ══════════════════════════════════════
                    WOMEN'S HEALTH AWARENESS SCORE EMBEDDED SECTION
                ══════════════════════════════════════ */}
                {(clinic?.marketing_services || []).includes('women_health_score') && (
                    <HomeEmbeddedWomensHealthSection clinic={clinic} />
                )}

                {/* ══════════════════════════════════════
                    DENTAL MARKETING SERVICES SHOWCASE SECTION
                ══════════════════════════════════════ */}
                {((clinic?.marketing_services || []).includes('smile_makeover') || (clinic?.marketing_services || []).includes('smile_score') || (clinic?.marketing_services || []).includes('dental_quiz') || (clinic?.marketing_services || []).includes('dental_health_quiz')) && (
                    <HomeDentalMarketingSection clinic={clinic} />
                )}

                {/* ══════════════════════════════════════
                    DENTAL HEALTH QUIZ EMBEDDED SECTION
                ══════════════════════════════════════ */}
                {dentalHealthQuiz && (
                    <div id="dental-quiz-section">
                        <HomeEmbeddedQuizSection
                            clinic={clinic}
                            quiz={dentalHealthQuiz}
                            session={dentalHealthQuizSession}
                            questions={dentalHealthQuizQuestions}
                            doctors={doctors.length > 0 ? doctors : teamMembers}
                            onDoctorSelect={handleSelectDoctorForAi}
                        />
                    </div>
                )}

                {selectedDoctorForAi && (
                    <DoctorAIChatDrawer
                        doctor={selectedDoctorForAi}
                        isOpen={isDoctorDrawerOpen}
                        onClose={() => setIsDoctorDrawerOpen(false)}
                    />
                )}

                {/* ══════════════════════════════════════
                    3. SERVICES & FACILITIES SECTION
                ══════════════════════════════════════ */}
                {services.length > 0 && (
                    <section className="py-20 bg-slate-100/60 relative">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            
                            {/* Section Header */}
                            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                                <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm"
                                      style={{
                                          backgroundColor: hexToRgba(secondaryColor, '0.10'),
                                          borderColor: hexToRgba(secondaryColor, '0.25'),
                                          color: secondaryColor
                                      }}>
                                    خدمات ومرافق متميزة 🏥
                                </span>
                                <h2 className="text-3xl md:text-4xl font-black text-slate-900">أحدث خدمات العناية والتشخيص</h2>
                                <p className="text-slate-500 text-sm md:text-base font-medium">نحن نوفر رعاية شاملة ومتكاملة من خلال أقسام تخصصية مجهزة بأحدث التقنيات الطبية العالمية.</p>
                            </div>

                            {/* Services Grid (3D Hover Lift Cards) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {services.map((service) => (
                                    <div 
                                        key={service.id}
                                        className="relative h-72 rounded-3xl overflow-hidden shadow-lg border border-slate-200 group cursor-pointer hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                                    >
                                        {/* Background Image */}
                                        <img 
                                            src={getServiceImage(service.title)} 
                                            alt={service.title} 
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        
                                        {/* Dark Gradient Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent opacity-90 transition-all duration-300" />
                                        
                                        {/* Accent Line on hover */}
                                        <div className="absolute bottom-0 right-0 left-0 h-1.5 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-right"
                                             style={{ backgroundColor: secondaryColor }} />

                                        {/* Card content */}
                                        <div className="absolute inset-0 p-8 flex flex-col justify-end text-right space-y-3 text-white">
                                            <div className="flex items-center gap-3">
                                                <span className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-xl shadow-inner border border-white/20 shrink-0">
                                                    🩺
                                                </span>
                                                <h3 className="font-black text-lg md:text-xl text-white group-hover:text-[var(--secondary-color)] transition-colors duration-200">
                                                    {service.title}
                                                </h3>
                                            </div>
                                            <p className="text-slate-200 text-xs md:text-sm leading-relaxed line-clamp-3 font-medium">
                                                {service.description}
                                            </p>

                                            <div className="pt-1 flex justify-start">
                                                <span className="text-[11px] font-black text-amber-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                                                    <span>اكتشف المزيد والتفاصيل</span>
                                                    <span>←</span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* ══════════════════════════════════════
                    INTERACTIVE BEAUTY QUIZ SECTION
                ══════════════════════════════════════ */}
                {clinic?.marketing_services?.includes('beauty_quiz') && (
                    <section className="py-20 bg-white relative overflow-hidden border-t border-slate-100">
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-right">
                            
                            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
                                <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm"
                                      style={{
                                          backgroundColor: hexToRgba(primaryColor, '0.08'),
                                          borderColor: hexToRgba(primaryColor, '0.20'),
                                          color: primaryColor
                                      }}>
                                    أداة الجمال التفاعلية ✨
                                </span>
                                <h2 className="text-3xl md:text-4xl font-black text-slate-900">ما هو الإجراء التجميلي المناسب لي؟</h2>
                                <p className="text-slate-500 text-sm">أجيبي عن 5 أسئلة سريعة لنقوم بتحليل بشرتك وملامحكِ واقتراح الخطة التجميلية الأنسب لكِ.</p>
                            </div>

                            <div className="bg-slate-50/80 rounded-3xl shadow-xl border border-slate-200 p-6 md:p-10 transition-all duration-300">
                                
                                {quizStep === 0 && (
                                    <div className="text-center py-6 space-y-6 flex flex-col items-center">
                                        <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-inner border border-slate-200 bg-white"
                                             style={{ color: primaryColor }}>
                                            👩‍⚕️
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-xl md:text-2xl font-black text-slate-900">احصلي على خطتك التجميلية الذكية مجاناً</h3>
                                            <p className="text-slate-500 text-xs md:text-sm max-w-md mx-auto leading-relaxed font-medium">
                                                يقوم هذا الاختبار المطور بتحليل طبيعتك وهدفك الجمالي ويوصي بأفضل الجلسات وحقن النضارة والفيلر المناسبة لكِ.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setQuizStep(1)}
                                            className="px-8 py-4 rounded-2xl text-white font-black text-sm transition-all duration-300 hover:scale-105 shadow-lg"
                                            style={{ 
                                                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                                boxShadow: `0 8px 24px ${hexToRgba(primaryColor, '0.30')}`
                                            }}
                                        >
                                            ابدئي الاستبيان التفاعلي 🚀
                                        </button>
                                    </div>
                                )}

                                {quizStep >= 1 && quizStep <= 5 && (
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center text-xs font-black text-slate-400">
                                                <span>السؤال {quizStep} من 5</span>
                                                <span style={{ color: primaryColor }}>{Math.round((quizStep / 5) * 100)}% اكتمل</span>
                                            </div>
                                            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full transition-all duration-300 rounded-full"
                                                    style={{ width: `${(quizStep / 5) * 100}%`, backgroundColor: primaryColor }}
                                                />
                                            </div>
                                        </div>

                                        <div className="py-2 border-r-4 pr-3.5" style={{ borderColor: primaryColor }}>
                                            <h3 className="text-lg md:text-xl font-black text-slate-900">
                                                {quizQuestions[quizStep - 1].question}
                                            </h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                            {quizQuestions[quizStep - 1].options.map((opt) => (
                                                <button
                                                    key={opt.key}
                                                    type="button"
                                                    onClick={() => handleAnswerSelect(quizQuestions[quizStep - 1].key, opt.key)}
                                                    className="p-5 rounded-2xl border text-right transition-all duration-300 hover:border-slate-300 flex items-center gap-4 bg-white hover:shadow-md group"
                                                >
                                                    <span className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl shadow-sm shrink-0 group-hover:scale-110 transition-all">
                                                        {opt.icon}
                                                    </span>
                                                    <span className="text-slate-800 font-bold text-xs md:text-sm group-hover:text-slate-900 transition-colors">
                                                        {opt.label}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {quizStep === 6 && quizResultData && (
                                    <div className="space-y-8 animate-in fade-in duration-300">
                                        <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-100 text-right space-y-2">
                                            <span className="text-xs font-black" style={{ color: primaryColor }}>نتيجتكِ التقديرية المقترحة:</span>
                                            <h3 className="text-xl md:text-2xl font-black text-slate-900">{quizResultData.title}</h3>
                                            <p className="text-slate-600 text-xs md:text-sm font-semibold leading-relaxed">
                                                {quizResultData.description}
                                            </p>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-sm font-black text-slate-800">العلاجات الموصى بها لكِ بالعيادة:</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                {quizResultData.procedures.map((proc, idx) => (
                                                    <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-white text-right space-y-1.5">
                                                        <div className="font-black text-slate-900 text-xs md:text-sm flex items-center gap-1.5">
                                                            <span style={{ color: primaryColor }}>✦</span>
                                                            <span>{proc.title}</span>
                                                        </div>
                                                        <p className="text-slate-500 text-[11px] leading-relaxed font-semibold">
                                                            {proc.desc}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 space-y-5">
                                            <div className="space-y-1">
                                                <h4 className="font-black text-slate-900 text-sm md:text-base">احصلي على خطتك التجميلية المجانية بالتفصيل 🎁</h4>
                                                <p className="text-slate-500 text-[11px] md:text-xs font-semibold">
                                                    سجلي بياناتك وسيقوم منسق عياداتنا بالتواصل معك هاتفياً أو عبر الواتساب لتزويدكِ بالخطة المكتوبة والخصومات.
                                                </p>
                                            </div>

                                            <form onSubmit={handleQuizSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                                                <div className="md:col-span-4 space-y-1.5">
                                                    <label className="text-[11px] font-black text-slate-700">الاسم الكامل *</label>
                                                    <input 
                                                        type="text" 
                                                        required
                                                        placeholder="اكتبي اسمك هنا"
                                                        value={leadName}
                                                        onChange={(e) => setLeadName(e.target.value)}
                                                        className="w-full p-3 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 bg-slate-50"
                                                    />
                                                </div>
                                                <div className="md:col-span-4 space-y-1.5">
                                                    <label className="text-[11px] font-black text-slate-700">رقم الجوال *</label>
                                                    <input 
                                                        type="tel" 
                                                        required
                                                        placeholder="05xxxxxx"
                                                        value={leadPhone}
                                                        onChange={(e) => setLeadPhone(e.target.value)}
                                                        className="w-full p-3 rounded-xl border border-slate-200 text-xs font-bold text-left focus:outline-none focus:ring-2 bg-slate-50"
                                                        dir="ltr"
                                                    />
                                                </div>
                                                <div className="md:col-span-4">
                                                    <button
                                                        type="submit"
                                                        disabled={quizSubmitting}
                                                        className="w-full py-3.5 rounded-xl text-white font-black text-xs md:text-sm hover:scale-102 transition-all shadow-lg flex items-center justify-center gap-2"
                                                        style={{ 
                                                            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                                                            boxShadow: `0 6px 20px ${hexToRgba(primaryColor, '0.30')}`
                                                        }}
                                                    >
                                                        {quizSubmitting ? <span>جاري الإرسال...</span> : <span>أرسل خطتي مجاناً ✨</span>}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>

                                        <div className="text-center">
                                            <button 
                                                type="button"
                                                onClick={resetQuiz}
                                                className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors py-1 border-b border-dashed border-slate-300"
                                            >
                                                إعادة إجراء الاختبار 🔄
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {quizStep === 7 && (
                                    <div className="text-center py-8 space-y-6 flex flex-col items-center animate-in zoom-in-95 duration-300">
                                        <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-3xl text-emerald-500 shadow-md">
                                            ✓
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-xl md:text-2xl font-black text-slate-900">تم تسجيل طلبكِ بنجاح!</h3>
                                            <p className="text-slate-500 text-xs md:text-sm max-w-md mx-auto leading-relaxed">
                                                شكراً لكِ. سيقوم منسق عيادات مجمع {clinicName} بالتواصل معكِ قريباً عبر الهاتف أو الواتساب.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={resetQuiz}
                                            className="px-6 py-2.5 rounded-full text-white font-black text-xs md:text-sm hover:scale-105 transition-all shadow-md"
                                            style={{ backgroundColor: primaryColor }}
                                        >
                                            إجراء اختبار جديد
                                        </button>
                                    </div>
                                )}

                            </div>
                        </div>
                    </section>
                )}

                {/* ══════════════════════════════════════
                    4. TESTIMONIALS SECTION
                ══════════════════════════════════════ */}
                <section className="py-20 bg-slate-50 relative overflow-hidden">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                            <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm"
                                  style={{
                                      backgroundColor: hexToRgba(secondaryColor, '0.10'),
                                      borderColor: hexToRgba(secondaryColor, '0.25'),
                                      color: secondaryColor
                                  }}>
                                آراء المرضى ⭐
                            </span>
                            <h2 className="text-3xl md:text-4xl font-black text-slate-900">ماذا يقول مرضانا عنا</h2>
                            <p className="text-slate-500 text-sm md:text-base font-medium">نحن نفخر بثقة مرضانا ونسعى دائماً لتقديم تجربة علاجية استثنائية وبأعلى معايير الإتقان.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                {
                                    name: 'سارة القحطاني',
                                    review: 'مجمع ممتاز وخدمة طبية رائعة. المساعد الطبي الذكي ساعدني كثيراً في معرفة التخصص والاستشارة قبل الحجز مع الطبيب المختص.',
                                    stars: 5,
                                    badge: 'مريض معتمد ✅',
                                    date: 'منذ أسبوعين'
                                },
                                {
                                    name: 'مريم الحربي',
                                    review: 'قمة في الرقي والاحترافية، معاملة الاستشاريين ممتازة والتجهيزات حديثة جداً والمواعيد دقيقة بدون أي تأخير.',
                                    stars: 5,
                                    badge: 'مريض معتمد ✅',
                                    date: 'منذ شهر'
                                },
                                {
                                    name: 'نورة الشمري',
                                    review: 'خدمات الرعاية والتجميل والتشخيص دقيقة ورائعة جداً، المكان يتميز بالنظافة والتعقيم العالي والهدوء الشديد.',
                                    stars: 5,
                                    badge: 'مريض معتمد ✅',
                                    date: 'منذ شهرين'
                                }
                            ].map((item, idx) => (
                                <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300">
                                    <div className="flex justify-between items-center">
                                        <div className="flex gap-1">
                                            {[...Array(item.stars)].map((_, i) => (
                                                <span key={i} className="text-amber-400 text-base">★</span>
                                            ))}
                                        </div>
                                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                                            {item.badge}
                                        </span>
                                    </div>
                                    <p className="text-slate-700 text-sm leading-relaxed font-medium text-right mt-4">
                                        "{item.review}"
                                    </p>
                                    <div className="border-t border-slate-100 mt-6 pt-4 flex items-center justify-between text-xs text-slate-400 font-bold">
                                        <span className="text-slate-900 font-black">{item.name}</span>
                                        <span>{item.date}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                    {/* ══════════════════════════════════════
                        5. NEAREST BRANCH SELECTION (Strictly from Database)
                    ══════════════════════════════════════ */}
                    {branches && branches.length > 0 && (
                        <section className="py-20 bg-white relative border-t border-slate-100">
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                                <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                                    <span className="inline-block text-xs font-black px-4.5 py-1.5 rounded-full border shadow-sm"
                                          style={{
                                              backgroundColor: hexToRgba(secondaryColor, '0.10'),
                                              borderColor: hexToRgba(secondaryColor, '0.25'),
                                              color: secondaryColor
                                          }}>
                                        فروعنا المتاحة 📍
                                    </span>
                                    <h2 className="text-3xl md:text-4xl font-black text-slate-900">اختر الفرع الأقرب إليك</h2>
                                    <p className="text-slate-500 text-sm md:text-base font-medium">يسعدنا استقبالكم في أي من فروعنا المنتشرة لتقديم رعاية طبية قريبة وممتازة.</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                                    {branches.map((branch, idx) => {
                                        const imgUrl = branch.image_path 
                                            ? (branch.image_path.startsWith('/') ? branch.image_path : '/' + branch.image_path)
                                            : 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80';

                                        return (
                                            <div 
                                                key={branch.id || idx}
                                                className="group bg-slate-50 rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
                                            >
                                                <div className="relative h-44 overflow-hidden shrink-0 bg-slate-200">
                                                    <img 
                                                        src={imgUrl} 
                                                        alt={branch.name}
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80';
                                                        }}
                                                    />
                                                    <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-[10px] font-black px-3 py-1 rounded-full text-slate-800 shadow-sm">
                                                        {branch.city || 'جدة'}
                                                    </span>
                                                    {branch.is_open_now !== false ? (
                                                        <span className="absolute bottom-3 left-3 bg-emerald-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm">
                                                            مفتوح الآن 🟢
                                                        </span>
                                                    ) : (
                                                        <span className="absolute bottom-3 left-3 bg-red-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm">
                                                            مغلق 🔴
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                                                    <div className="space-y-2 text-right">
                                                        <h3 className="font-black text-base text-slate-900 group-hover:text-indigo-600 transition-colors duration-200">
                                                            {branch.name}
                                                        </h3>
                                                        <p className="text-slate-500 text-xs font-semibold leading-relaxed flex items-start gap-1.5 justify-start">
                                                            <span className="shrink-0">📍</span>
                                                            {branch.address}
                                                        </p>
                                                        <p className="text-slate-500 text-xs font-semibold flex items-center gap-1.5 justify-start">
                                                            <span>⏰</span>
                                                            {branch.hours || 'السبت - الخميس: 9 ص - 9 م'}
                                                        </p>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-2 pt-2">
                                                        <a 
                                                            href={branch.google_maps_url || 'https://maps.google.com'} 
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="py-2.5 rounded-xl border text-center text-xs font-black transition-all block bg-white hover:bg-slate-100 shadow-sm"
                                                            style={{ borderColor: primaryColor, color: primaryColor }}
                                                        >
                                                            الخرائط 🗺️
                                                        </a>
                                                        <a 
                                                            href={`tel:${branch.phone || clinic?.phone || ''}`}
                                                            className="py-2.5 rounded-xl text-center text-xs font-black transition-all block text-white shadow"
                                                            style={{ backgroundColor: primaryColor }}
                                                        >
                                                            اتصل الآن 📞
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>
                    )}

                {/* ══════════════════════════════════════
                    6. WORKING HOURS & BOOKING CALLOUT
                ══════════════════════════════════════ */}
                <section id="booking-section" className="py-20 bg-slate-100/70 relative">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-white flex flex-col justify-between relative overflow-hidden shadow-2xl border border-slate-800 transition-all duration-300">
                            
                            {/* Ambient background light */}
                            <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
                                 style={{ backgroundColor: primaryColor }} />
                            <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
                                 style={{ backgroundColor: secondaryColor }} />

                            <div className="space-y-6 relative z-10 text-right">
                                <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-6">
                                    <div className="flex items-center gap-3">
                                        <span className="w-12 h-12 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-2xl shadow-inner text-teal-400 shrink-0">
                                            ⏰
                                        </span>
                                        <div>
                                            <h3 className="font-black text-xl md:text-2xl text-white">ساعات العمل ومركز الاستجابة</h3>
                                            <p className="text-slate-400 text-xs font-semibold mt-0.5">جدول مواعيد واستقبال المراجعين الرسمية</p>
                                        </div>
                                    </div>
                                    <span className="text-xs font-black px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                        <span>المركز يستقبل اتصالاتكم الآن</span>
                                    </span>
                                </div>

                                <p className="text-slate-300 text-sm md:text-base font-medium leading-relaxed">
                                    نحن هنا لخدمتك ورعاية صحتك. يسعدنا استقبال اتصالاتكم واستفساراتكم، أو تشريفنا بالزيارة خلال أوقات العمل الرسمية:
                                </p>

                                {/* Structured High-Legibility Table */}
                                <div className="bg-slate-950/90 rounded-2xl border border-slate-800 overflow-hidden shadow-inner divide-y divide-slate-800">
                                    <div className="flex items-center justify-between p-4 md:px-6 hover:bg-slate-800/40 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-xs" />
                                            <span className="text-white text-xs md:text-sm font-black">السبت - الخميس</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-emerald-300 text-xs md:text-sm font-black dir-ltr">9:00 ص - 9:00 م</span>
                                            <span className="text-[10px] font-black px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">متاح 🟢</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 md:px-6 hover:bg-slate-800/40 transition-colors bg-slate-900/40">
                                        <div className="flex items-center gap-3">
                                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-xs" />
                                            <span className="text-slate-300 text-xs md:text-sm font-bold">الجمعة</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-slate-400 text-xs md:text-sm font-semibold">عطلة أسبوعية</span>
                                            <span className="text-[10px] font-black px-3 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30">مغلق 🔴</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 md:px-6 hover:bg-slate-800/40 transition-colors bg-teal-950/20">
                                        <div className="flex items-center gap-3">
                                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-xs animate-pulse" />
                                            <span className="text-white text-xs md:text-sm font-black">قسم الطوارئ والاستشارات الذكية</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-amber-300 text-xs md:text-sm font-black">24 ساعة / 7 أيام</span>
                                            <span className="text-[10px] font-black px-3 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">طوارئ ⚡</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-slate-800 pt-6 mt-8 relative z-10 text-right flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-400 font-bold">مركز الاتصال والمساعدة المباشرة:</p>
                                    <p className="text-2xl text-white font-black tracking-wide" dir="ltr">
                                        {clinic?.phone || '0500000003'}
                                    </p>
                                </div>
                                <Link 
                                    href={getLink('/contact')}
                                    className="px-8 py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-sky-600 hover:from-teal-400 hover:to-sky-500 text-white font-black text-xs md:text-sm text-center shadow-xl hover:scale-105 transition-all duration-300"
                                >
                                    احجز موعدك الآن ←
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    7. STICKY MOBILE BOTTOM BAR
                ══════════════════════════════════════ */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-4 py-3 shadow-2xl flex justify-around items-center">
                    <a 
                        href={`tel:${clinic?.phone || '0500000003'}`}
                        className="flex flex-col items-center gap-1 text-slate-700 text-[10px] font-black"
                    >
                        <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm shadow-sm">
                            📞
                        </span>
                        <span>اتصال</span>
                    </a>
                    
                    <a 
                        href={`https://wa.me/${(clinic?.phone || '0500000003').replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-1 text-slate-700 text-[10px] font-black"
                    >
                        <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm shadow-sm">
                            💬
                        </span>
                        <span>واتساب</span>
                    </a>

                    {teamMembers.length > 0 && (
                        <button
                            type="button"
                            onClick={() => handleSelectDoctorForAi(teamMembers[0])}
                            className="flex flex-col items-center gap-1 text-slate-700 text-[10px] font-black"
                        >
                            <span className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-sm shadow-sm">
                                🤖
                            </span>
                            <span>استشارة</span>
                        </button>
                    )}

                    <Link 
                        href={getLink('/contact')}
                        className="px-5 py-2.5 rounded-full text-white font-black text-xs shadow-md"
                        style={{ backgroundColor: primaryColor }}
                    >
                        حجز موعد ✨
                    </Link>
                </div>

            </div>
        </ClinicLayout>
    );
}
