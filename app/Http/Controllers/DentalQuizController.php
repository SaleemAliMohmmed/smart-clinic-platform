<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Clinic;
use App\Models\DentalQuizSession;
use App\Services\DentalQuizService;

class DentalQuizController extends Controller
{
    protected DentalQuizService $quizService;

    public function __construct(DentalQuizService $quizService)
    {
        $this->quizService = $quizService;
    }

    /**
     * Display Dental Treatment Finder Quiz Page.
     */
    public function show(string $slug)
    {
        $clinic = Clinic::where('slug', $slug)->firstOrFail();

        $marketingServices = $clinic->marketing_services ?? [];
        $isDental = $clinic->hasType('dental') || in_array('dental_quiz', $marketingServices);

        if (!$isDental) {
            abort(404, 'أداة تقييم العلاج مخصصة لعيادات الأسنان فقط.');
        }

        $session = $this->quizService->createSession($clinic);

        return Inertia::render('Clinic/DentalTreatmentFinderPage', [
            'clinic'   => $clinic,
            'session'  => $session,
            'doctors'  => $clinic->doctors()->where('is_active', true)->with('aiProfile')->get(),
            'services' => $clinic->services()->where('is_active', true)->get(),
        ]);
    }

    /**
     * API: Complete Quiz and get educational recommendations.
     */
    public function complete(Request $request)
    {
        $request->validate([
            'session_uuid' => 'required|string|exists:dental_quiz_sessions,session_uuid',
            'answers'      => 'required|array',
        ]);

        $session = DentalQuizSession::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->quizService->completeQuiz($session, $request->input('answers'));

        return response()->json([
            'success'         => true,
            'session'         => $result['session'],
            'recommendations' => $result['recommendations'],
        ]);
    }

    /**
     * API: Create Dental Quiz Lead.
     */
    public function createLead(Request $request)
    {
        $request->validate([
            'session_uuid'     => 'required|string|exists:dental_quiz_sessions,session_uuid',
            'name'             => 'required|string|max:255',
            'phone'            => 'required|string|max:50',
            'selected_service' => 'nullable|string|max:255',
        ]);

        $session = DentalQuizSession::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->quizService->createLead($session, $request->all());

        return response()->json([
            'success'      => true,
            'whatsapp_url' => $result['whatsapp_url'],
        ]);
    }
}
