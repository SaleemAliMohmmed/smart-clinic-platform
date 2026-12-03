<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Clinic;
use App\Models\SkinAnalysis;
use App\Services\SkinAnalysisService;

class SkinAnalysisController extends Controller
{
    protected SkinAnalysisService $skinService;

    public function __construct(SkinAnalysisService $skinService)
    {
        $this->skinService = $skinService;
    }

    /**
     * Helper to verify if clinic is allowed to run AI Skin Analysis.
     */
    protected function checkClinicAccess(Clinic $clinic): void
    {
        $isBeautyType = $clinic->hasType('beauty') || $clinic->hasType('dermatology') || $clinic->hasType('aesthetic');
        $isMarketingEnabled = in_array('ai_skin_analysis', $clinic->marketing_services ?? []);

        if (!$isBeautyType && !$isMarketingEnabled) {
            abort(403, 'ميزة تحليل البشرة بالذكاء الاصطناعي مخصصة لعيادات التجميل والجلدية فقط.');
        }
    }

    /**
     * API: Start a new AI Skin Analysis session.
     */
    public function start(Request $request, string $clinic_slug)
    {
        $clinic = Clinic::where('slug', $clinic_slug)->firstOrFail();
        $this->checkClinicAccess($clinic);

        $session = $this->skinService->createSession($clinic);

        return response()->json([
            'success' => true,
            'session' => $session,
        ]);
    }

    /**
     * API: Analyze image via AI Vision Service.
     */
    public function analyze(Request $request, string $clinic_slug)
    {
        $clinic = Clinic::where('slug', $clinic_slug)->firstOrFail();
        $this->checkClinicAccess($clinic);

        $request->validate([
            'session_uuid' => 'required|string|exists:skin_analyses,session_uuid',
            'image_base64' => 'required|string',
        ]);

        $session = SkinAnalysis::where('session_uuid', $request->input('session_uuid'))->firstOrFail();

        try {
            $analysisData = $this->skinService->analyzeImage($session, $request->input('image_base64'));

            return response()->json([
                'success' => true,
                'session' => $session->fresh(),
                'analysis'=> $analysisData,
            ]);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'reason'  => $session->fresh()->rejection_reason ?? 'NO_FACE',
            ], 422);
        } catch (\Throwable $e) {
            \Log::error("Skin Analysis Controller Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ غير متوقع أثناء تحليل البشرة. يرجى المحاولة مرة أخرى.',
            ], 500);
        }
    }

    /**
     * API: Save Lead details (Name & Phone) to unlock full report.
     */
    public function lead(Request $request, string $clinic_slug)
    {
        $clinic = Clinic::where('slug', $clinic_slug)->firstOrFail();
        $this->checkClinicAccess($clinic);

        $request->validate([
            'session_uuid' => 'required|string|exists:skin_analyses,session_uuid',
            'name'         => 'required|string|max:255',
            'phone'        => 'required|string|max:50',
        ]);

        $session = SkinAnalysis::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->skinService->saveLead($session, $request->all());

        return response()->json([
            'success'      => true,
            'whatsapp_url' => $result['whatsapp_url'],
            'lead'         => $result['lead'],
        ]);
    }

    /**
     * API: Log funnel & interaction events.
     */
    public function logEvent(Request $request, string $clinic_slug)
    {
        $clinic = Clinic::where('slug', $clinic_slug)->firstOrFail();

        $request->validate([
            'session_uuid' => 'required|string|exists:skin_analyses,session_uuid',
            'event'        => 'required|string|max:50',
        ]);

        $session = SkinAnalysis::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        
        $event = $request->input('event');
        if ($event === 'whatsapp_clicked') {
            $session->update(['whatsapp_clicked' => true]);
        } elseif ($event === 'booking_clicked') {
            $session->update(['booking_clicked' => true]);
        }

        $this->skinService->logEvent($session, $event, $request->input('metadata', []));

        return response()->json(['success' => true]);
    }

    /**
     * API: Fetch full session data.
     */
    public function show(Request $request, string $clinic_slug, string $session_uuid)
    {
        $clinic = Clinic::where('slug', $clinic_slug)->firstOrFail();
        $session = SkinAnalysis::where('clinic_id', $clinic->id)
            ->where('session_uuid', $session_uuid)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'session' => $session,
        ]);
    }
}
