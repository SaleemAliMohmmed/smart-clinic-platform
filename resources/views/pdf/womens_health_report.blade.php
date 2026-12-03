<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>دليل العناية بصحة المرأة - {{ $clinic->name }}</title>
    <style>
        @page {
            margin: 25px;
        }
        body {
            font-family: 'DejaVu Sans', 'Xingkai SC', sans-serif;
            direction: rtl;
            text-align: right;
            color: #1e293b;
            background-color: #ffffff;
            font-size: 13px;
            line-height: 1.6;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #f1f5f9;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .header h1 {
            color: #be185d;
            font-size: 22px;
            margin: 0 0 5px 0;
        }
        .header p {
            color: #64748b;
            font-size: 12px;
            margin: 0;
        }
        .score-card {
            background-color: #fdf2f8;
            border: 1px solid #fbcfe8;
            border-radius: 12px;
            padding: 20px;
            text-align: center;
            margin-bottom: 25px;
        }
        .score-number {
            font-size: 36px;
            font-weight: bold;
            color: #be185d;
            margin: 10px 0;
        }
        .score-level {
            display: inline-block;
            background-color: #be185d;
            color: #ffffff;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
        }
        .section-title {
            color: #831843;
            font-size: 15px;
            font-weight: bold;
            border-right: 4px solid #be185d;
            padding-right: 10px;
            margin-top: 20px;
            margin-bottom: 10px;
        }
        .box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px 15px;
            margin-bottom: 15px;
        }
        .list-item {
            margin-bottom: 8px;
        }
        .positive {
            color: #047857;
            font-weight: bold;
        }
        .focus {
            color: #b45309;
            font-weight: bold;
        }
        .disclaimer {
            margin-top: 30px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
            font-size: 10px;
            color: #94a3b8;
            text-align: center;
            line-height: 1.4;
        }
        .footer {
            text-align: center;
            font-size: 11px;
            color: #64748b;
            margin-top: 15px;
        }
    </style>
</head>
<body>

    <div class="header">
        <h1>🌸 دليل العناية بصحة المرأة والتوعية الذاتية</h1>
        <p>{{ $clinic->name }} | مؤشر الوعي والعناية بصحة المرأة</p>
    </div>

    <div class="score-card">
        <div>مؤشر الوعي والعناية الخاص بـ: <strong>{{ $lead->name }}</strong></div>
        <div class="score-number">{{ $lead->score }} / 100</div>
        <div class="score-level">{{ $lead->result_level }}</div>
        <p style="margin-top: 10px; font-size: 11px; color: #475569;">
            هذه النتيجة تعكس إجاباتكِ حول بعض العادات والممارسات الصحية، وتساعدكِ في الاطلاع على جوانب تعزيز الصحة والعناية الذاتية.
        </p>
    </div>

    <div class="section-title">✨ نقاط إيجابية وممارسات ممتازة في نمط حياتكِ:</div>
    <div class="box">
        @foreach($positivePoints as $point)
            <div class="list-item positive">✓ {{ $point }}</div>
        @endforeach
    </div>

    <div class="section-title">🌱 جوانب إضافية يمكنكِ إعطاؤها مزيداً من الاهتمام:</div>
    <div class="box">
        @foreach($focusPoints as $point)
            <div class="list-item focus">• {{ $point }}</div>
        @endforeach
    </div>

    <div class="section-title">💡 إرشادات توعوية عامة لصحة المرأة:</div>
    <div class="box">
        <div class="list-item"><strong>المتابعة الصحية والدورية:</strong> الفحوصات الطبية المنتظمة تساعد في الاطمئنان المبكر وتعزيز الوقاية.</div>
        <div class="list-item"><strong>النشاط البدني والرياضة:</strong> ممارسة 150 دقيقة أسبوعياً من النشاط البدني المعتدل تسهم في صحة القلب والهرمونات.</div>
        <div class="list-item"><strong>النوم الجيد والراحة:</strong> الحصول على 7-8 ساعات من النوم المنتظم يدعم صحة الجهاز المناعي والنفسي.</div>
        <div class="list-item"><strong>التغذية المتوازنة:</strong> تناول الوجبات الغنية بالألياف والبروتين والحديد والكالسيوم يحافظ على الحيوية والنشاط.</div>
    </div>

    <div class="section-title">🩺 أسئلة يمكنكِ مناقشتها مع الطبيبة المختصة:</div>
    <div class="box">
        <div class="list-item">1. ما هي الفحوصات الطبية الدورية الموصى بها لي بناءً على عمري ونمط حياتي؟</div>
        <div class="list-item">2. كيف يمكنني تحسين جودة النوم ونظام التغذية والنشاط اليومي بشكل يتناسب مع صحتي؟</div>
        <div class="list-item">3. ما هي المكملات الغذائية أو الفيتامينات النافعة التي ينصح بها عند الحاجة؟</div>
    </div>

    <div class="disclaimer">
        <strong>تنبيه توعوي هام:</strong> هذا الدليل والمؤشر توعوي يعتمد على إجاباتكِ حول بعض العادات والممارسات الصحية، ولا يمثل تقييمًا طبيًا أو تشخيصًا لحالتكِ الصحية ولا يغني عن استشارة الطبيب المختص في العيادة.
    </div>

    <div class="footer">
        للحجز والاستفسار: {{ $clinic->phone }} | {{ $clinic->address }}
    </div>

</body>
</html>
