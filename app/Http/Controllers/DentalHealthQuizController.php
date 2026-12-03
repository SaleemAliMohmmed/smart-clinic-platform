<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Clinic;
use App\Models\DentalHealthSession;
use App\Services\DentalHealthQuizService;

class DentalHealthQuizController extends Controller
{
    protected DentalHealthQuizService $quizService;

    public function __construct(DentalHealthQuizService $quizService)
    {
        $this->quizService = $quizService;
    }

    /**
     * Display Dental Health Quiz Page.
     */
    public function show(string $slug)
    {
        $clinic = Clinic::where('slug', $slug)->firstOrFail();

        $marketingServices = $clinic->marketing_services ?? [];
        $isDental = ($clinic->clinic_type === 'dental') || in_array('dental_health_quiz', $marketingServices);

        if (!$isDental) {
            abort(404, 'أداة اختبر معلوماتك عن صحة أسنانك مخصصة لعيادات الأسنان فقط.');
        }

        $quiz = $this->quizService->getActiveQuiz($clinic);
        $session = $this->quizService->startSession($clinic, $quiz);
        $questions = $quiz->questions()->get();

        return Inertia::render('Clinic/DentalHealthQuizPage', [
            'clinic'    => $clinic,
            'quiz'      => $quiz,
            'session'   => $session,
            'questions' => $questions,
            'doctors'   => $clinic->doctors()->where('is_active', true)->with('aiProfile')->get(),
            'services'  => $clinic->services()->where('is_active', true)->get(),
        ]);
    }

    /**
     * API: Complete Health Quiz and calculate score.
     */
    public function complete(Request $request)
    {
        $request->validate([
            'session_uuid' => 'required|string|exists:dental_health_sessions,session_uuid',
            'answers'      => 'required|array',
        ]);

        $session = DentalHealthSession::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->quizService->completeQuiz($session, $request->input('answers'));

        return response()->json([
            'success'           => true,
            'session'           => $result['session'],
            'score'             => $result['score'],
            'total'             => $result['total'],
            'performance_badge' => $result['performance_badge'],
            'incorrect_topics'  => $result['incorrect_topics'],
        ]);
    }

    /**
     * API: Create Lead and return WhatsApp CTA.
     */
    public function createLead(Request $request)
    {
        $request->validate([
            'session_uuid' => 'required|string|exists:dental_health_sessions,session_uuid',
            'name'         => 'required|string|max:255',
            'phone'        => 'required|string|max:50',
            'email'        => 'nullable|email|max:255',
        ]);

        $session = DentalHealthSession::where('session_uuid', $request->input('session_uuid'))->firstOrFail();
        $result = $this->quizService->createLead($session, $request->all());

        return response()->json([
            'success'      => true,
            'whatsapp_url' => $result['whatsapp_url'],
        ]);
    }
}
