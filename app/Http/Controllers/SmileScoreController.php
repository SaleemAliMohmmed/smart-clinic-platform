<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Clinic;
use App\Models\SmileSession;
use App\Services\SmileAnalysisService;

class SmileScoreController extends Controller
{
    protected SmileAnalysisService $smileService;

    public function __construct(SmileAnalysisService $smileService)
    {
        $this->smileService = $smileService;
    }

    /**
     * Display the Smile Score Page for a dental clinic.
     */
    public function show(string $slug)
    {
        $clinic = Clinic::where('slug', $slug)->firstOrFail();

        // Check clinic type or marketing services toggle
        $marketingServices = $clinic->marketing_services ?? [];
        $isDental = ($clinic->clinic_type === 'dental') || in_array('smile_score', $marketingServices);

        if (!$isDental) {
            abort(404, 'أداة Smile Score مخصصة لعيادات الأسنان فقط.');
        }

        $session = $this->smileService->createSession($clinic);

        return Inertia::render('Clinic/SmileScorePage', [
            'clinic'   => $clinic,
            'session'  => $session,
            'doctors'  => $clinic->doctors()->where('is_active', true)->with('aiProfile')->get(),
            'services' => $clinic->services()->where('is_active', true)->get(),
        ]);
    }

    /**
     * API: Save CV analysis results.
     */
    public function saveAnalysis(Request $request)
    {
        $request->validate([
            'session_uuid'            => 'required|string|exists:smile_sessions,session_uuid',
            'valid'                   => 'required|boolean',
            'symmetry_score'          => 'nullable|integer',
            'color_consistency_score' => 'nullable|integer',
            'visible_alignment_score' => 'nullable|integer',
            'visibility_score'        => 'nullable|integer',
            'reason'                  => 'nullable|string',
            'image_base64'            => 'nullable|string',
        ]);

        $session = SmileSession::where('session_uuid', $request->input('session_uuid'))->firstOrFail();

        try {
            $analysis = $this->smileService->saveAnalysis($session, $request->all());

            return response()->json([
                'success'  => true,
                'session'  => $session->fresh(),
                'analysis' => $analysis,
            ]);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'reason'  => $request->input('reason', 'TEETH_NOT_VISIBLE'),
            ], 422);
        }
    }

    /**
     * API: Create Dental Lead & get WhatsApp CTA.
     */
    public function createLead(Request $request)
    {
        $request->validate([
            'session_uuid'     => 'required|string|exists:smile_sessions,session_uuid',
            'name'             => 'required|string|max:255',
            'phone'            => 'required|string|max:50',
            'selected_service' => 'nullable|string|max:255',
        ]);

        $session = SmileSession::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->smileService->createLead($session, $request->all());

        return response()->json([
            'success'      => true,
            'whatsapp_url' => $result['whatsapp_url'],
        ]);
    }

    /**
     * API: Log User Interactions & Events.
     */
    public function logEvent(Request $request)
    {
        $request->validate([
            'session_uuid' => 'required|string|exists:smile_sessions,session_uuid',
            'event'        => 'required|string|max:50',
        ]);

        $session = SmileSession::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $this->smileService->logEvent($session, $request->input('event'), $request->input('metadata', []));

        return response()->json(['success' => true]);
    }
}
