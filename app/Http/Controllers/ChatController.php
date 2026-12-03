<?php

namespace App\Http\Controllers;

use App\Models\Clinic;
use App\Models\ChatSession;
use App\Models\ChatMessage;
use App\Services\AiConsultationService;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    protected $aiService;

    public function __construct(AiConsultationService $aiService)
    {
        $this->aiService = $aiService;
    }

    /**
     * Start a new chat session for a client.
     */
    public function startSession(Request $request, $clinic_slug)
    {
        // 1. Validate inputs
        $request->validate([
            'name' => 'required|string|max:100',
            'phone' => ['required', 'string', 'regex:/^(05|5)[0-9]{8}$/'],
            'consultation_type' => 'required|string|in:quick,smart',
            'terms_accepted' => 'required|accepted',
        ], [
            'phone.regex' => 'يجب إدخال رقم جوال سعودي صحيح (مثال: 0512345678 أو 512345678).',
            'terms_accepted.accepted' => 'يجب الموافقة على الشروط والأحكام للاستمرار.',
        ]);

        // 2. Resolve current clinic
        $clinic = $request->attributes->get('clinic') ?? Clinic::where('slug', $clinic_slug)->firstOrFail();

        // 3. Create chat session
        $session = ChatSession::create([
            'clinic_id' => $clinic->id,
            'customer_name' => $request->name,
            'phone_number' => $request->phone,
            'consultation_type' => $request->consultation_type,
            'status' => 'active',
        ]);

        // 4. Return session ID
        return response()->json([
            'chat_session_id' => $session->id,
            'customer_name' => $session->customer_name,
            'consultation_type' => $session->consultation_type,
        ]);
    }

    /**
     * Send a message and retrieve the AI assistant's response.
     */
    public function sendMessage(Request $request, $clinic_slug)
    {
        // 1. Validate input
        $request->validate([
            'chat_session_id' => 'required|integer|exists:chat_sessions,id',
            'message' => 'required|string|max:2000',
            'next_question' => 'nullable|string|max:2000',
        ]);

        // 2. Resolve current clinic & session
        $clinic = $request->attributes->get('clinic') ?? Clinic::where('slug', $clinic_slug)->firstOrFail();
        $session = ChatSession::findOrFail($request->chat_session_id);

        // Security check: ensure session belongs to the active clinic
        if ($session->clinic_id !== $clinic->id) {
            return response()->json(['error' => 'Unauthorized session access.'], 403);
        }

        // 3. Save user message
        ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender' => 'user',
            'message_content' => $request->message,
        ]);

        // 4. If next question is provided, save it as assistant message and return immediately (Expert flow)
        if ($request->filled('next_question')) {
            ChatMessage::create([
                'chat_session_id' => $session->id,
                'sender' => 'assistant',
                'message_content' => $request->next_question,
            ]);

            return response()->json([
                'success' => true
            ]);
        }

        // 5. Get history (messages before the new message is saved) - Rapid flow
        $history = ChatMessage::where('chat_session_id', $session->id)
            ->where('id', '!=', $session->id)
            ->orderBy('id', 'asc')
            ->get()
            ->toArray();

        // 6. Get AI reply
        $reply = $this->aiService->getResponse($clinic, $session->consultation_type, $history, $request->message);

        // 7. Save assistant message
        ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender' => 'assistant',
            'message_content' => $reply,
        ]);

        return response()->json([
            'reply' => $reply,
        ]);
    }

    /**
     * Start the expert consultation, save complaint info and fetch 10 diagnostic questions.
     */
    public function startExpertSession(Request $request, $clinic_slug)
    {
        $request->validate([
            'chat_session_id' => 'required|integer|exists:chat_sessions,id',
            'complaint' => 'required|string|max:255',
            'description' => 'nullable|string|max:3000',
        ]);

        $clinic = $request->attributes->get('clinic') ?? Clinic::where('slug', $clinic_slug)->firstOrFail();
        $session = ChatSession::findOrFail($request->chat_session_id);

        if ($session->clinic_id !== $clinic->id) {
            return response()->json(['error' => 'Unauthorized session access.'], 403);
        }

        // Save intake info
        $session->update([
            'complaint' => $request->complaint,
            'description' => $request->description,
        ]);

        // Generate 10 diagnostic questions
        $questions = $this->aiService->generateExpertQuestions($clinic, $request->complaint, $request->description ?? '');

        // Save intake info as context in Chat history
        ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender' => 'user',
            'message_content' => "الشكوى الرئيسية: {$request->complaint}. تفاصيل الحالة: " . ($request->description ?? 'لا يوجد'),
        ]);

        // Save first question immediately as assistant message
        if (count($questions) > 0) {
            ChatMessage::create([
                'chat_session_id' => $session->id,
                'sender' => 'assistant',
                'message_content' => $questions[0],
            ]);
        }

        return response()->json([
            'questions' => $questions
        ]);
    }

    /**
     * Compile QA pairs, fetch AI report summary, and generate PDF.
     */
    public function generateExpertReport(Request $request, $clinic_slug)
    {
        $request->validate([
            'chat_session_id' => 'required|integer|exists:chat_sessions,id',
        ]);

        $clinic = $request->attributes->get('clinic') ?? Clinic::where('slug', $clinic_slug)->firstOrFail();
        $session = ChatSession::findOrFail($request->chat_session_id);

        if ($session->clinic_id !== $clinic->id) {
            return response()->json(['error' => 'Unauthorized session access.'], 403);
        }

        // Construct QA pairs by matching assistant questions with user answers
        $messages = ChatMessage::where('chat_session_id', $session->id)
            ->orderBy('id', 'asc')
            ->get();

        $qaPairs = [];
        $tempQuestion = null;
        foreach ($messages as $msg) {
            if ($msg->sender === 'assistant') {
                $tempQuestion = $msg->message_content;
            } elseif ($msg->sender === 'user' && $tempQuestion !== null) {
                // Skip initial intake message
                if (strpos($msg->message_content, 'الشكوى الرئيسية:') === 0) {
                    continue;
                }
                $qaPairs[] = [
                    'question' => $tempQuestion,
                    'answer' => $msg->message_content
                ];
                $tempQuestion = null;
            }
        }

        // Generate AI clinical summary
        $summaryData = $this->aiService->generateExpertReportSummaryData($clinic, $qaPairs);
        $summary = $this->aiService->generateExpertReportSummary($clinic, $qaPairs);

        // Save summary as final message
        ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender' => 'assistant',
            'message_content' => "التقرير الاستشاري المبدئي:\n" . $summary,
        ]);

        // PDF parameters
        $pdfData = [
            'clinicName'    => $clinic->name,
            'primaryColor'  => $clinic->primary_color ?? '#6c4d9c',
            'secondaryColor'=> $clinic->secondary_color ?? '#dca72a',
            'patientName'   => $session->customer_name,
            'patientPhone'  => $session->phone_number,
            'date'          => now()->format('Y-m-d  H:i'),
            'complaint'     => $session->complaint ?? 'غير محدد',
            'qaPairs'       => $qaPairs,
            'summary'       => $summary,
            'summaryData'   => $summaryData,
            'session_id'    => $session->id,
        ];

        // Generate PDF stream using DomPDF wrapper (A4, UTF-8 font subset)
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.expert_report', $pdfData)
            ->setPaper('a4', 'portrait')
            ->setOption(['isHtml5ParserEnabled' => true, 'isRemoteEnabled' => true, 'defaultFont' => 'Tajawal']);

        $fileName = 'report_' . $session->id . '_' . time() . '.pdf';
        $pdfDirectory = public_path('reports');
        if (!file_exists($pdfDirectory)) {
            mkdir($pdfDirectory, 0755, true);
        }
        $pdfPath = $pdfDirectory . '/' . $fileName;
        file_put_contents($pdfPath, $pdf->output());

        $relativeUrl = '/reports/' . $fileName;
        $session->update([
            'pdf_path' => $relativeUrl,
            'status' => 'completed'
        ]);

        return response()->json([
            'pdf_url' => $relativeUrl
        ]);
    }
}
