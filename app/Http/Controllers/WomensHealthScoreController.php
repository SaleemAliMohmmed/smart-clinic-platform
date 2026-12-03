<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Clinic;
use App\Models\WomenHealthAssessment;
use App\Models\WomenHealthLead;
use App\Services\WomensHealthScoreService;

class WomensHealthScoreController extends Controller
{
    protected WomensHealthScoreService $scoreService;

    public function __construct(WomensHealthScoreService $scoreService)
    {
        $this->scoreService = $scoreService;
    }

    /**
     * Display Women's Health Awareness Score Landing Page.
     */
    public function show(string $slug)
    {
        $clinic = Clinic::where('slug', $slug)->firstOrFail();

        $marketingServices = $clinic->marketing_services ?? [];
        $isWomenHealth = in_array($clinic->clinic_type, ['women_health', 'womans_health', 'women-health'])
            || in_array('women_health_score', $marketingServices);

        if (!$isWomenHealth) {
            abort(404, 'مؤشر الوعي والعناية بصحة المرأة مخصص لعيادات صحة المرأة فقط.');
        }

        $questions = $this->scoreService->getActiveQuestions($clinic);
        $assessment = $this->scoreService->startAssessment($clinic);

        return Inertia::render('Clinic/WomensHealthScorePage', [
            'clinic'     => $clinic,
            'assessment' => $assessment,
            'questions'  => $questions,
            'doctors'    => $clinic->doctors()->where('is_active', true)->get(),
            'services'   => $clinic->services()->where('is_active', true)->get(),
        ]);
    }

    /**
     * API: Start a new assessment session.
     */
    public function start(Request $request, string $slug)
    {
        $clinic = Clinic::where('slug', $slug)->firstOrFail();
        $questions = $this->scoreService->getActiveQuestions($clinic);
        $assessment = $this->scoreService->startAssessment($clinic);

        return response()->json([
            'success'    => true,
            'assessment' => $assessment,
            'questions'  => $questions,
        ]);
    }

    /**
     * API: Calculate score server-side from raw user answers.
     */
    public function submit(Request $request)
    {
        $request->validate([
            'session_uuid' => 'required|string|exists:women_health_assessments,session_uuid',
            'answers'      => 'required|array',
        ]);

        $assessment = WomenHealthAssessment::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->scoreService->calculateScore($assessment, $request->input('answers'));

        return response()->json([
            'success'           => true,
            'score'             => $result['score'],
            'result_level'      => $result['result_level'],
            'level_badge'       => $result['level_badge'],
            'description'       => $result['description'],
            'color'             => $result['color'],
            'dimension_scores'  => $result['dimension_scores'],
            'positive_points'   => $result['positive_points'],
            'focus_points'      => $result['focus_points'],
        ]);
    }

    /**
     * API: Submit lead form, generate PDF, and return WhatsApp CTA link.
     */
    public function createLead(Request $request)
    {
        $request->validate([
            'session_uuid' => 'required|string|exists:women_health_assessments,session_uuid',
            'name'         => 'required|string|max:255',
            'phone'        => 'required|string|max:50|regex:/^[0-9+\s-]{8,20}$/',
            'email'        => 'nullable|email|max:255',
        ], [
            'name.required'  => 'يرجى كتابة الاسم.',
            'phone.required' => 'يرجى إدخال رقم الجوال.',
            'phone.regex'    => 'يرجى كتابة رقم جوال صحيح.',
        ]);

        $assessment = WomenHealthAssessment::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->scoreService->createLead($assessment, $request->all());

        return response()->json([
            'success'      => true,
            'lead'         => $result['lead'],
            'pdf_url'      => $result['pdf_url'],
            'whatsapp_url' => $result['whatsapp_url'],
        ]);
    }

    /**
     * Download Generated PDF Report.
     */
    public function downloadPdf(int $lead_id)
    {
        $lead = WomenHealthLead::findOrFail($lead_id);
        if (!$lead->pdf_path || !file_exists(public_path($lead->pdf_path))) {
            abort(404, 'ملف التقرير غير موجود.');
        }

        return response()->download(public_path($lead->pdf_path), 'دليل_العناية_بصحة_المرأة.pdf');
    }
}
