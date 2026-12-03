<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use Inertia\Inertia;

class ClinicController extends Controller
{
    /**
     * Display the clinic home page.
     */
    public function home(Request $request)
    {
        $clinic = $request->attributes->get('clinic');
        $services = $clinic ? $clinic->services()->where('is_active', true)->orderBy('id', 'desc')->limit(6)->get() : [];
        $doctorsList = $clinic ? $clinic->doctors()->where('is_active', true)->with('aiProfile')->get() : collect();
        $teamList = $clinic ? $clinic->teamMembers()->where('is_active', true)->get() : collect();
        $allDoctors = $doctorsList->concat($teamList)->unique('id')->values();

        $branches = $clinic ? $clinic->branches()->where('is_active', true)->orderBy('sort_order', 'asc')->orderBy('id', 'asc')->get() : [];

        $dentalHealthQuiz = null;
        $dentalHealthQuizQuestions = [];
        $dentalHealthQuizSession = null;

        if ($clinic && ($clinic->hasType('dental') || in_array('smile_makeover', $clinic->marketing_services ?? []) || in_array('dental_health_quiz', $clinic->marketing_services ?? []) || in_array('dental_quiz', $clinic->marketing_services ?? []))) {
            $quizService = app(\App\Services\DentalHealthQuizService::class);
            $dentalHealthQuiz = $quizService->getActiveQuiz($clinic);
            $dentalHealthQuizSession = $quizService->startSession($clinic, $dentalHealthQuiz);
            $dentalHealthQuizQuestions = $dentalHealthQuiz->questions()->get();
        }

        return Inertia::render('Clinic/Home', [
            'services'                  => $services,
            'teamMembers'              => $allDoctors,
            'doctors'                  => $allDoctors,
            'branches'                 => $branches,
            'dentalHealthQuiz'          => $dentalHealthQuiz,
            'dentalHealthQuizSession'   => $dentalHealthQuizSession,
            'dentalHealthQuizQuestions' => $dentalHealthQuizQuestions,
        ]);
    }

    /**
     * Display the clinic services page.
     */
    public function services(Request $request)
    {
        $clinic = $request->attributes->get('clinic');
        $services = $clinic ? $clinic->services()->where('is_active', true)->orderBy('id', 'desc')->get() : [];

        return Inertia::render('Clinic/Services', [
            'services' => $services,
        ]);
    }

    /**
     * Display the clinic contact page.
     */
    public function contact(Request $request)
    {
        return Inertia::render('Clinic/Contact');
    }

    /**
     * Display the clinic team page.
     */
    public function team(Request $request)
    {
        $clinic = $request->attributes->get('clinic');
        $teamMembers = [];
        if ($clinic) {
            $doctors = $clinic->doctors()->where('is_active', true)->orderBy('sort_order', 'asc')->with('aiProfile')->get();
            $team = $clinic->teamMembers()->where('is_active', true)->orderBy('id', 'asc')->get();
            $teamMembers = $doctors->count() > 0 ? $doctors : $team;
        }

        return Inertia::render('Clinic/Team', [
            'teamMembers' => $teamMembers,
        ]);
    }

    /**
     * Display the clinic AI Beauty Mirror page.
     */
    public function beautyMirror(Request $request)
    {
        $clinic = $request->attributes->get('clinic');

        // Check if beauty_mirror is active in clinic marketing services
        if (!$clinic || !in_array('beauty_mirror', $clinic->marketing_services ?? [])) {
            return redirect()->route('clinic.home', ['clinic_slug' => $clinic->slug]);
        }

        return Inertia::render('Clinic/BeautyMirrorPage');
    }

    /**
     * Display the doctor detail and interactive booking page.
     */
    public function showDoctor(Request $request, $clinic_slug, $id)
    {
        $clinic = $request->attributes->get('clinic');
        if (!$clinic) {
            abort(404, 'Clinic not found');
        }

        // Search in Doctor model first, fallback to TeamMember
        $doctor = $clinic->doctors()->with(['aiProfile', 'services', 'faqs'])->find($id);
        
        if (!$doctor) {
            $teamMember = $clinic->teamMembers()->find($id);
            if ($teamMember) {
                $doctor = [
                    'id' => $teamMember->id,
                    'name' => $teamMember->name,
                    'title' => 'استشاري متميز',
                    'specialty' => $teamMember->specialty,
                    'bio' => $teamMember->bio,
                    'photo_path' => $teamMember->image_path,
                    'is_verified' => true,
                    'is_active' => true,
                    'services' => [],
                    'faqs' => [],
                ];
            } else {
                abort(404, 'Doctor not found');
            }
        }

        // Generate schedule data for the next 7 days
        $days = [];
        $arabicDayNames = [
            'Saturday' => 'السبت',
            'Sunday' => 'الأحد',
            'Monday' => 'الاثنين',
            'Tuesday' => 'الثلاثاء',
            'Wednesday' => 'الأربعاء',
            'Thursday' => 'الخميس',
            'Friday' => 'الجمعة',
        ];

        $today = \Carbon\Carbon::now();
        for ($i = 0; $i < 7; $i++) {
            $date = $today->copy()->addDays($i);
            $dayEnglish = $date->format('l');
            $dayArabic = $arabicDayNames[$dayEnglish] ?? $dayEnglish;
            
            $isFriday = ($dayEnglish === 'Friday');
            
            $slots = [];
            if (!$isFriday) {
                $times = [
                    '09:00 ص', '09:30 ص', '10:00 ص', '10:30 ص', '11:00 ص', '11:30 ص',
                    '04:30 م', '05:00 م', '05:30 م', '06:00 م', '06:30 م', '07:00 م', '07:30 م', '08:00 م'
                ];
                
                foreach ($times as $idx => $time) {
                    // Seed realistic availability: deterministic pseudo-random status
                    $hash = crc32($date->toDateString() . $time . $id);
                    $isBooked = ($hash % 4 === 0); // ~25% slots booked
                    $slots[] = [
                        'id' => "slot_{$i}_{$idx}",
                        'time' => $time,
                        'is_available' => !$isBooked,
                    ];
                }
            }

            $availableCount = count(array_filter($slots, fn($s) => $s['is_available']));
            $status = $isFriday ? 'مغلق 🔴' : ($availableCount > 6 ? 'متاح 🟢' : ($availableCount > 0 ? 'مزدحم 🟠' : 'مكتمل 🔴'));

            $days[] = [
                'date_str' => $date->toDateString(),
                'date_formatted' => $date->format('d/m'),
                'day_name' => $dayArabic,
                'is_today' => ($i === 0),
                'is_friday' => $isFriday,
                'status' => $status,
                'available_count' => $availableCount,
                'slots' => $slots,
            ];
        }

        return Inertia::render('Clinic/DoctorDetail', [
            'doctor' => $doctor,
            'scheduleDays' => $days,
        ]);
    }

    /**
     * Handle Doctor appointment booking.
     */
    public function bookDoctorAppointment(Request $request, $clinic_slug, $id)
    {
        $clinic = $request->attributes->get('clinic');
        
        $validated = $request->validate([
            'patient_name' => 'required|string|max:255',
            'patient_phone' => 'required|string|max:50',
            'date' => 'required|string',
            'time_slot' => 'required|string',
            'consultation_type' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $bookingRef = 'CL-' . strtoupper(substr(md5(uniqid()), 0, 6));

        if ($clinic) {
            \App\Models\Lead::create([
                'clinic_id' => $clinic->id,
                'name' => $validated['patient_name'],
                'phone' => $validated['patient_phone'],
                'lead_type' => 'doctor_booking',
                'data' => [
                    'doctor_id' => $id,
                    'booking_ref' => $bookingRef,
                    'date' => $validated['date'],
                    'time_slot' => $validated['time_slot'],
                    'consultation_type' => $validated['consultation_type'] ?? 'clinic_visit',
                    'notes' => $validated['notes'] ?? '',
                ]
            ]);
        }

        return response()->json([
            'success' => true,
            'booking_ref' => $bookingRef,
            'message' => 'تم حجز موعدك بنجاح!',
            'details' => [
                'ref' => $bookingRef,
                'patient_name' => $validated['patient_name'],
                'date' => $validated['date'],
                'time_slot' => $validated['time_slot'],
            ]
        ]);
    }
}
