@php
    $arabic = new \ArPHP\I18N\Arabic();
    $ar = function($text, $maxChars = 95) use ($arabic) {
        if (empty($text)) return '';
        $lines = explode("\n", (string)$text);
        $reshapedLines = array_map(function($line) use ($arabic, $maxChars) {
            if (preg_match('/\p{Arabic}/u', $line)) {
                return $arabic->utf8Glyphs($line, $maxChars);
            }
            return $line;
        }, $lines);
        return implode("\n", $reshapedLines);
    };
@endphp
<!DOCTYPE html>
<html lang="ar">
<head>
    <meta charset="utf-8">
    <title>{{ $ar('التقرير التشخيصي الأولي') }} - {{ $ar($patientName) }}</title>
    <style>
        @page {
            margin: 0px;
        }

        @font-face {
            font-family: 'Tajawal';
            font-style: normal;
            font-weight: normal;
            src: url('{{ public_path("fonts/Tajawal-Regular.ttf") }}') format('truetype');
        }
        @font-face {
            font-family: 'Tajawal';
            font-style: normal;
            font-weight: bold;
            src: url('{{ public_path("fonts/Tajawal-Bold.ttf") }}') format('truetype');
        }

        /* ============================================
           BASE
        ============================================ */
        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            font-family: 'Tajawal', 'DejaVu Sans', sans-serif;
            direction: ltr;
            text-align: right;
            color: #1e293b;
            background-color: #ffffff;
            font-size: 13px;
            line-height: 1.8;
            padding: 0;
            margin: 0;
        }

        /* ============================================
           HEADER BAND
        ============================================ */
        .header-band {
            background-color: {{ $primaryColor }};
            padding: 24px 32px 18px 32px;
            margin: 0;
        }

        .header-top {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 16px;
        }

        .clinic-name-cell {
            text-align: right;
            vertical-align: middle;
        }

        .clinic-title {
            font-size: 22px;
            font-weight: bold;
            color: #ffffff;
            margin-bottom: 3px;
        }

        .report-subtitle {
            font-size: 11.5px;
            color: rgba(255,255,255,0.85);
            font-weight: normal;
        }

        .report-id-cell {
            text-align: left;
            vertical-align: middle;
        }

        .report-badge {
            background-color: rgba(255,255,255,0.18);
            border: 1px solid rgba(255,255,255,0.35);
            border-radius: 8px;
            padding: 6px 14px;
            display: inline-block;
            text-align: center;
        }

        .report-badge-label {
            font-size: 9px;
            color: rgba(255,255,255,0.80);
            display: block;
            margin-bottom: 2px;
        }

        .report-badge-value {
            font-size: 14px;
            font-weight: bold;
            color: #ffffff;
        }

        /* Patient info strip inside header */
        .patient-strip {
            background-color: rgba(255,255,255,0.14);
            border-radius: 8px;
            padding: 10px 16px;
        }

        .patient-strip table {
            width: 100%;
            border-collapse: collapse;
        }

        .patient-strip td {
            font-size: 11px;
            color: #ffffff;
            padding: 2px 10px 2px 0;
            white-space: nowrap;
            text-align: right;
            vertical-align: middle;
        }

        .patient-strip .label {
            color: rgba(255,255,255,0.70);
            font-size: 9px;
            display: block;
            margin-bottom: 2px;
        }

        .patient-strip .value {
            font-weight: bold;
            color: #ffffff;
            font-size: 12px;
        }

        .header-accent-bar {
            height: 5px;
            background-color: {{ $secondaryColor }};
        }

        /* ============================================
           MAIN CONTENT WRAPPER
        ============================================ */
        .content-wrapper {
            padding: 24px 32px 20px 32px;
            background-color: #ffffff;
        }

        .section-header {
            margin-bottom: 12px;
            margin-top: 18px;
            text-align: right;
            padding-right: 4px;
        }

        .section-title-text {
            font-size: 15px;
            font-weight: bold;
            color: {{ $primaryColor }};
            border-bottom: 2px solid {{ $secondaryColor }};
            padding-bottom: 3px;
            display: inline-block;
        }

        /* ============================================
           SUMMARY CARD & SUB-CARDS
        ============================================ */
        .summary-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-right: 5px solid {{ $primaryColor }};
            border-radius: 8px;
            padding: 14px 20px;
            margin-bottom: 10px;
            text-align: right;
        }

        .critical-card {
            background-color: #fffbeb;
            border-color: #fef3c7;
            border-right: 5px solid #f59e0b;
        }

        .recommendation-card {
            background-color: #f0f9ff;
            border-color: #e0f2fe;
            border-right: 5px solid #0284c7;
        }

        .card-subtitle-header {
            font-size: 13.5px;
            font-weight: bold;
            color: {{ $primaryColor }};
            margin-bottom: 8px;
            border-bottom: 1px dashed #cbd5e1;
            padding-bottom: 4px;
            text-align: right;
        }

        .warning-header {
            color: #b45309;
            border-bottom-color: #fde68a;
        }

        .info-header {
            color: #0369a1;
            border-bottom-color: #bae6fd;
        }

        .bullet-list {
            list-style: none;
            padding: 0;
            margin: 0;
        }

        .bullet-list li {
            font-size: 12.5px;
            color: #334155;
            line-height: 1.8;
            margin-bottom: 6px;
            text-align: right;
            padding-right: 2px;
        }

        .bullet-icon {
            font-weight: bold;
            color: {{ $primaryColor }};
            margin-left: 6px;
        }

        .warning-bullet {
            color: #f59e0b;
        }

        .check-bullet {
            color: #0284c7;
            font-weight: bold;
        }

        /* ============================================
           QA CARDS
        ============================================ */
        .qa-container {
            margin-bottom: 14px;
        }

        .qa-card {
            background-color: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            margin-bottom: 10px;
            overflow: hidden;
        }

        .qa-card-header {
            background-color: #f1f5f9;
            border-bottom: 1px solid #e2e8f0;
            padding: 10px 20px;
            text-align: right;
        }

        .qa-number-badge {
            display: inline-block;
            background-color: {{ $primaryColor }};
            color: #ffffff;
            font-size: 10px;
            font-weight: bold;
            padding: 2px 8px;
            border-radius: 12px;
            margin-left: 8px;
        }

        .qa-question-text {
            font-size: 13px;
            font-weight: bold;
            color: {{ $primaryColor }};
        }

        .qa-card-body {
            padding: 10px 20px 12px 20px;
            text-align: right;
        }

        .qa-answer-label {
            font-size: 10px;
            color: #64748b;
            font-weight: bold;
            display: block;
            margin-bottom: 3px;
        }

        .qa-answer-text {
            font-size: 12px;
            color: #334155;
            line-height: 1.7;
        }

        /* ============================================
           DISCLAIMER
        ============================================ */
        .disclaimer-section {
            background-color: #fffbeb;
            border: 1px solid #fef3c7;
            border-right: 5px solid {{ $secondaryColor }};
            border-radius: 8px;
            padding: 14px 22px;
            margin-top: 22px;
            text-align: right;
        }

        .disclaimer-title {
            font-size: 12.5px;
            font-weight: bold;
            color: #92400e;
            margin-bottom: 4px;
        }

        .disclaimer-text {
            font-size: 11px;
            color: #78350f;
            line-height: 1.75;
        }

        /* ============================================
           FOOTER
        ============================================ */
        .page-footer {
            margin-top: 24px;
            padding-top: 14px;
            border-top: 1px solid #e2e8f0;
        }

        .footer-table {
            width: 100%;
            border-collapse: collapse;
        }

        .footer-left {
            text-align: right;
            font-size: 9.5px;
            color: #64748b;
        }

        .footer-right {
            text-align: left;
            font-size: 9.5px;
            color: #94a3b8;
        }

        .divider {
            height: 1px;
            background-color: #e2e8f0;
            margin: 16px 0;
        }

        .watermark-strip {
            background-color: #f8fafc;
            border-top: 1px solid #e2e8f0;
            padding: 6px 32px;
            font-size: 9px;
            color: #94a3b8;
            text-align: center;
        }
    </style>
</head>
<body>

    <!-- HEADER BAND -->
    <div class="header-band">
        <table class="header-top">
            <tr>
                <td class="clinic-name-cell">
                    <div class="clinic-title">{{ $ar($clinicName) }}</div>
                    <div class="report-subtitle">{{ $ar('التقرير التشخيصي الاستشاري المبدئي') }} &nbsp;|&nbsp; Preliminary AI Diagnostic Report</div>
                </td>
                <td class="report-id-cell">
                    <div class="report-badge">
                        <span class="report-badge-label">{{ $ar('رقم التقرير') }}</span>
                        <span class="report-badge-value">#{{ str_pad((string)($session_id ?? '001'), 5, '0', STR_PAD_LEFT) }}</span>
                    </div>
                </td>
            </tr>
        </table>

        <!-- Patient info strip -->
        <div class="patient-strip">
            <table>
                <tr>
                    <td>
                        <span class="label">{{ $ar('اسم المريض') }}</span>
                        <span class="value">{{ $ar($patientName) }}</span>
                    </td>
                    <td>
                        <span class="label">{{ $ar('رقم الجوال') }}</span>
                        <span class="value">{{ $patientPhone }}</span>
                    </td>
                    <td>
                        <span class="label">{{ $ar('تاريخ الاستشارة') }}</span>
                        <span class="value">{{ $date }}</span>
                    </td>
                    <td>
                        <span class="label">{{ $ar('الشكوى الطبية') }}</span>
                        <span class="value">{{ $ar($complaint) }}</span>
                    </td>
                </tr>
            </table>
        </div>
    </div>
    <div class="header-accent-bar"></div>

    <!-- MAIN CONTENT -->
    <div class="content-wrapper">

        <!-- Section 1: AI Diagnostic Summary -->
        <div class="section-header">
            <span class="section-title-text">{{ $ar('ملخص الحالة والتشخيص الأولي المقترح') }}</span>
        </div>

        @if(!empty($summaryData) && is_array($summaryData))
            <!-- 1. Condition Summary Card -->
            @if(!empty($summaryData['condition_summary']))
            <div class="summary-card">
                <div class="card-subtitle-header">
                    📌 &nbsp; {{ $ar('التشخيص المبدئي وملخص الحالة:') }}
                </div>
                <ul class="bullet-list">
                    @foreach($summaryData['condition_summary'] as $item)
                    <li><span class="bullet-icon">•</span> {{ $ar($item, 95) }}</li>
                    @endforeach
                </ul>
            </div>
            @endif

            <!-- 2. Critical Flags Card -->
            @if(!empty($summaryData['critical_flags']))
            <div class="summary-card critical-card">
                <div class="card-subtitle-header warning-header">
                    ⚠️ &nbsp; {{ $ar('النقاط السريرية والمؤشرات التي تتطلب انتباهاً:') }}
                </div>
                <ul class="bullet-list">
                    @foreach($summaryData['critical_flags'] as $item)
                    <li><span class="bullet-icon warning-bullet">⚠</span> {{ $ar($item, 95) }}</li>
                    @endforeach
                </ul>
            </div>
            @endif

            <!-- 3. Recommendations Card -->
            @if(!empty($summaryData['recommendations']))
            <div class="summary-card recommendation-card">
                <div class="card-subtitle-header info-header">
                    🩺 &nbsp; {{ $ar('التوصيات والفحوصات الطبية المقترحة للطبيب:') }}
                </div>
                <ul class="bullet-list">
                    @foreach($summaryData['recommendations'] as $item)
                    <li><span class="bullet-icon check-bullet">✓</span> {{ $ar($item, 95) }}</li>
                    @endforeach
                </ul>
            </div>
            @endif
        @else
            <div class="summary-card">
                <p>{{ $ar($summary, 95) }}</p>
            </div>
        @endif

        <div class="divider"></div>

        <!-- Section 2: Q&A Cards -->
        <div class="section-header">
            <span class="section-title-text">{{ $ar('تفاصيل الأسئلة التشخيصية وإجابات المريض') }} ({{ count($qaPairs) }} {{ $ar('أسئلة') }})</span>
        </div>

        <div class="qa-container">
            @foreach($qaPairs as $index => $pair)
            <div class="qa-card">
                <div class="qa-card-header">
                    <span class="qa-number-badge">{{ $index + 1 }}</span>
                    <span class="qa-question-text">{{ $ar($pair['question'], 95) }}</span>
                </div>
                <div class="qa-card-body">
                    <span class="qa-answer-label">{{ $ar('إجابة المريض:') }}</span>
                    <span class="qa-answer-text">{{ $ar($pair['answer'] ?: '—', 95) }}</span>
                </div>
            </div>
            @endforeach
        </div>

        <!-- Medical Disclaimer -->
        <div class="disclaimer-section">
            <div class="disclaimer-title">⚠️ &nbsp; {{ $ar('إخلاء مسؤولية طبي هام') }} — Medical Disclaimer</div>
            <div class="disclaimer-text">
                {{ $ar('هذا التقرير هو تشخيص أولي إرشادي مبدئي يهدف إلى تسهيل عملية الفحص الطبي وتزويد الطبيب المعالج بتغذية راجعة أولية عن حالة المريض. لا يغني هذا التقرير بأي شكل من الأشكال عن الاستشارة الطبية المباشرة أو الفحص السريري مع الطبيب المختص في المجمع. يرجى مراجعة الطبيب المختص لإتمام التشخيص والعلاج المناسب.', 95) }}
            </div>
        </div>

        <!-- Footer -->
        <div class="page-footer">
            <table class="footer-table">
                <tr>
                    <td class="footer-left">
                        {{ $ar('تم توليد هذا التقرير تلقائياً بواسطة نظام الاستشارات الذكي لمجمع') }} {{ $ar($clinicName) }} {{ $ar('الطبي.') }}
                    </td>
                    <td class="footer-right">
                        © {{ date('Y') }} · {{ $ar('جميع الحقوق محفوظة') }}
                    </td>
                </tr>
            </table>
        </div>

    </div>

    <!-- Subtle watermark strip -->
    <div class="watermark-strip">
        AI-Assisted Preliminary Report &nbsp;|&nbsp; {{ $ar($clinicName) }} &nbsp;·&nbsp; {{ $date }}
    </div>

</body>
</html>
