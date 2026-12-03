<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\DoctorChatSession;
use App\Models\DoctorChatMessage;
use App\Models\Lead;
use App\Services\DoctorAiService;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class DoctorAiController extends Controller
{
    protected DoctorAiService $aiService;

    public function __construct(DoctorAiService $aiService)
    {
        $this->aiService = $aiService;
    }

    /**
     * Get active doctors for clinic.
     */
    public function getDoctors(Request $request)
    {
        $clinicId = $request->input('clinic_id');
        $query = Doctor::with(['aiProfile', 'services' => function($q) {
            $q->where('is_active', true);
        }, 'faqs'])->where('is_active', true);

        if ($clinicId) {
            $query->where('clinic_id', $clinicId);
        }

        $doctors = $query->orderBy('sort_order', 'asc')->get();

        return response()->json([
            'success' => true,
            'doctors' => $doctors
        ]);
    }

    /**
     * Start a Doctor AI Chat Session.
     */
    /**
     * Start a Doctor AI Chat Session.
     */
    public function startSession(Request $request)
    {
        $doctorId = $request->input('doctor_id');
        $doctor = null;

        if ($doctorId) {
            // 1. Try to find directly in Doctor model
            $doctor = Doctor::with(['clinic', 'aiProfile', 'services', 'faqs'])->find($doctorId);

            // 2. If not found in Doctor model, check TeamMember model
            if (!$doctor) {
                $teamMember = \App\Models\TeamMember::find($doctorId);
                if ($teamMember) {
                    $doctor = Doctor::where('clinic_id', $teamMember->clinic_id)
                        ->where('name', $teamMember->name)
                        ->with(['clinic', 'aiProfile', 'services', 'faqs'])
                        ->first();

                    if (!$doctor) {
                        $doctor = Doctor::create([
                            'clinic_id'        => $teamMember->clinic_id,
                            'name'             => $teamMember->name,
                            'specialty'        => $teamMember->specialty,
                            'bio'              => $teamMember->bio,
                            'photo_path'       => $teamMember->image_path,
                            'experience_years' => $teamMember->experience_years,
                            'is_active'        => true,
                            'is_verified'      => true,
                        ]);
                        $doctor->load(['clinic', 'aiProfile', 'services', 'faqs']);
                    }
                }
            }
        }

        // 3. Fallback: retrieve first active Doctor for the clinic
        if (!$doctor) {
            $clinicId = $request->input('clinic_id');
            if ($clinicId) {
                $doctor = Doctor::where('clinic_id', $clinicId)->where('is_active', true)->with(['clinic', 'aiProfile', 'services', 'faqs'])->first();
            }
            if (!$doctor) {
                $doctor = Doctor::where('is_active', true)->with(['clinic', 'aiProfile', 'services', 'faqs'])->first();
            }
        }

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'لم نتمكن من العثور على بيانات الطبيب المطلوبة.'
            ], 404);
        }

        // Ensure DoctorAiProfile exists
        if (!$doctor->aiProfile) {
            \App\Models\DoctorAiProfile::create([
                'doctor_id'       => $doctor->id,
                'system_prompt'   => "أنت مستشار طبي ذكي لعيادة {$doctor->clinic->name} وللطبيب د. {$doctor->name} تخصص {$doctor->specialty}.",
                'welcome_message' => "مرحباً 👋 أنا المساعد الذكي الخاص بد. {$doctor->name}. يمكنك سؤالي عن خدمات العيادة، مدة الجلسة، خطوات الإجراء، أو حجز موعد.",
                'is_enabled'      => true,
            ]);
            $doctor->load('aiProfile');
        }

        $sessionToken = $request->input('session_token') ?: Str::random(32);

        $session = DoctorChatSession::firstOrCreate(
            ['session_token' => $sessionToken],
            [
                'clinic_id' => $doctor->clinic_id,
                'doctor_id' => $doctor->id,
                'user_name' => $request->input('user_name'),
                'user_phone'=> $request->input('user_phone'),
            ]
        );

        $welcomeMessage = $doctor->aiProfile->welcome_message ?? "مرحباً 👋 أنا المساعد الذكي الخاص بد. {$doctor->name}. يمكنك سؤالي عن خدماتها، مدة الجلسة، خطوات الإجراء، أو ما يمكن معرفته قبل حجز الموعد.";

        // Save welcome message if new session
        if ($session->wasRecentlyCreated) {
            DoctorChatMessage::create([
                'chat_session_id' => $session->id,
                'sender'          => 'assistant',
                'message_content' => $welcomeMessage
            ]);
        }

        $messages = DoctorChatMessage::where('chat_session_id', $session->id)
            ->orderBy('created_at', 'asc')
            ->get();

        $clinicType = strtolower($doctor->clinic->clinic_type ?? 'beauty');
        $specialty = strtolower($doctor->specialty ?? '');
        $clinicName = mb_strtolower($doctor->clinic->name ?? '');

        $isWomenHealth = strpos($clinicType, 'women') !== false 
            || mb_strpos($clinicName, 'مرأة') !== false 
            || mb_strpos($clinicName, 'نساء') !== false 
            || mb_strpos($clinicName, 'حمل') !== false 
            || mb_strpos($specialty, 'نساء') !== false 
            || mb_strpos($specialty, 'عقم') !== false;

        if ($isWomenHealth) {
            $quickQuestions = [
                ['id' => 'ivf',       'label' => '🌸 ما هي خدمات العقم وأطفال الأنابيب؟', 'text' => 'ما هي خدمات وبرامج تقنيات الإخصاب المساعد وأطفال الأنابيب وحالات تأخر الإنجاب المتاحة لدى الطبيب؟'],
                ['id' => 'price',     'label' => '💰 كم أسعار كشفية وخدمات الطبيب؟',       'text' => 'ما هي أسعار وعروض الخدمات المتاحة لدى الطبيب في عيادة صحة المرأة؟'],
                ['id' => 'pregnancy', 'label' => '👶 كيف يتم متابعة الحمل الدقيقة؟',     'text' => 'كيف تتم متابعة الحمل والتعامل مع حالات الحمل الحرجة والولادة الآمنة بالعيادة؟'],
                ['id' => 'prep',      'label' => '📋 كيف أتحضر للزيارة الأولى؟',        'text' => 'ما هي التحضيرات والإرشادات الطبية الهامة قبل الحضور للكشف والتأكد من الفحوصات؟'],
            ];
        } else if (strpos($clinicType, 'dental') !== false || strpos($specialty, 'أسنان') !== false) {
            $quickQuestions = [
                ['id' => 'price',    'label' => '💰 كم تكلفة العلاج؟', 'text' => 'ما هي تكلفة وأسعار خدمات الأسنان المتاحة لدى الطبيب؟'],
                ['id' => 'pain',     'label' => '🦷 هل الإجراء مؤلم؟',  'text' => 'هل الجلسة مؤلمة وهل يُستخدم التخدير الموضعي المريح؟'],
                ['id' => 'duration', 'label' => '⏱️ كم تستغرق الجلسة؟', 'text' => 'كم استغراق الجلسة عادةً وما هو وقت التعافي؟'],
                ['id' => 'prep',     'label' => '⚡ ما هو التجهيز المطلوب؟', 'text' => 'ما هي النصائح والتجهيزات المطلوبة قبل الحضور لموعد الأسنان؟'],
            ];
        } else {
            // Beauty / Dermatology default (e.g. Lumi Aesthetics)
            $quickQuestions = [
                ['id' => 'price',     'label' => '💰 كم سعر الخدمة؟',  'text' => 'ما هي أسعار وعروض الخدمات المتوفرة لدى الطبيب؟'],
                ['id' => 'duration',  'label' => '⏱️ كم تستغرق الجلسة؟', 'text' => 'كم تستغرق جلسة الإجراء عادةً وهل أحتاج فترة تعافي؟'],
                ['id' => 'sessions',  'label' => '📅 كم جلسة عادةً؟',  'text' => 'كم عدد الجلسات الموصى بها عادةً للحصول على نتيجة مثالية؟'],
                ['id' => 'steps',     'label' => '✨ كيف تتم الجلسة؟',  'text' => 'كيف تتم خطوات الإجراء وهل يُستخدم تخدير موضعى؟'],
                ['id' => 'aftercare', 'label' => '🧴 ماذا أتوقع بعد الجلسة؟', 'text' => 'ما هي تعليمات العناية بالنفس والنصائح بعد الجلسة؟'],
            ];
        }

        return response()->json([
            'success'        => true,
            'session_token'  => $session->session_token,
            'doctor'         => $doctor,
            'welcome_message'=> $welcomeMessage,
            'quick_questions'=> $quickQuestions,
            'messages'       => $messages,
        ]);
    }

    /**
     * Send User Message to Doctor AI.
     */
    public function sendMessage(Request $request)
    {
        $request->validate([
            'session_token'   => 'required|string',
            'message_content' => 'required|string',
        ]);

        $session = DoctorChatSession::where('session_token', $request->session_token)->firstOrFail();

        $result = $this->aiService->answerUserQuestion($session, $request->message_content);

        return response()->json([
            'success'          => true,
            'reply'            => $result['reply'],
            'show_cta'         => $result['show_cta'],
            'interaction_count'=> $result['interaction_count'],
        ]);
    }

    /**
     * Track Lead CTA click (WhatsApp or Booking).
     */
    public function trackLeadCTA(Request $request)
    {
        $request->validate([
            'session_token' => 'required|string',
            'cta_type'      => 'required|in:whatsapp,booking',
        ]);

        $session = DoctorChatSession::where('session_token', $request->session_token)->first();
        if (!$session) {
            return response()->json(['success' => false, 'message' => 'Session not found']);
        }

        $doctor = Doctor::find($session->doctor_id);

        $lead = Lead::create([
            'clinic_id'        => $session->clinic_id,
            'doctor_id'        => $session->doctor_id,
            'name'             => $session->user_name ?? 'زائر استشارة الطبيب',
            'phone'            => $session->user_phone ?? 'غير مدخل',
            'source'           => 'doctor_ai_chat',
            'lead_type'        => 'doctor_pre_booking',
            'whatsapp_clicked' => $request->cta_type === 'whatsapp',
            'booking_clicked'  => $request->cta_type === 'booking',
            'session_id'       => $session->session_token,
            'data'             => [
                'doctor_name'  => $doctor->name ?? '',
                'doctor_title' => $doctor->title ?? '',
                'cta_clicked'  => $request->cta_type,
            ]
        ]);

        $session->update(['lead_id' => $lead->id]);

        // Generate WhatsApp custom pre-filled message URL
        $whatsappUrl = null;
        if ($doctor && $doctor->whatsapp_number) {
            $num = preg_replace('/[^0-9]/', '', $doctor->whatsapp_number);
            $msg = "مرحباً، لدي استفسار مسبق قبل حجز موعد مع د. {$doctor->name} (رقم الجلسة: #{$session->id})...";
            $whatsappUrl = "https://wa.me/{$num}?text=" . urlencode($msg);
        }

        return response()->json([
            'success'      => true,
            'lead_id'      => $lead->id,
            'whatsapp_url' => $whatsappUrl,
            'booking_url'  => $doctor->booking_url ?? '/booking',
        ]);
    }
}
