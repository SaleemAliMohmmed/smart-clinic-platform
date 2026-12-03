<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Clinic;
use App\Models\Lead;
use App\Models\BeautyMirrorSession;
use App\Models\BeautyMirrorEvent;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;

class BeautyMirrorController extends Controller
{
    /**
     * Start a new Beauty Mirror session.
     */
    public function startSession(Request $request)
    {
        $request->validate([
            'clinic_id' => 'required|exists:clinics,id',
            'device_info' => 'nullable|string|max:255',
        ]);

        $token = (string) Str::uuid();

        BeautyMirrorSession::create([
            'clinic_id' => $request->clinic_id,
            'session_token' => $token,
            'device_info' => $request->device_info,
        ]);

        // Log the initial mirror_opened event
        BeautyMirrorEvent::create([
            'session_token' => $token,
            'event_name' => 'mirror_opened',
            'metadata' => [
                'timestamp' => now()->toIso8601String(),
                'ip' => $request->ip(),
            ]
        ]);

        return response()->json([
            'success' => true,
            'session_token' => $token,
        ]);
    }

    /**
     * Log a mirror interaction event.
     */
    public function logEvent(Request $request)
    {
        $request->validate([
            'session_token' => 'required|exists:beauty_mirror_sessions,session_token',
            'event_name' => 'required|string|max:100',
            'metadata' => 'nullable|array',
        ]);

        BeautyMirrorEvent::create([
            'session_token' => $request->session_token,
            'event_name' => $request->event_name,
            'metadata' => $request->metadata ?? [],
        ]);

        return response()->json([
            'success' => true,
        ]);
    }

    /**
     * Save the simulation image locally on the server.
     */
    public function saveResult(Request $request)
    {
        $request->validate([
            'session_token' => 'required|exists:beauty_mirror_sessions,session_token',
            'image' => 'required|string', // Base64 image
        ]);

        $sessionToken = $request->session_token;
        $base64Image = $request->image;

        // Decode Base64 image
        if (preg_match('/^data:image\/(\w+);base64,/', $base64Image, $type)) {
            $base64Image = substr($base64Image, strpos($base64Image, ',') + 1);
            $type = strtolower($type[1]); // jpg, png, etc.

            if (!in_array($type, ['jpg', 'jpeg', 'png', 'webp'])) {
                return response()->json(['success' => false, 'message' => 'نوع الصورة غير صالح'], 400);
            }

            $base64Image = base64_decode($base64Image);

            if ($base64Image === false) {
                return response()->json(['success' => false, 'message' => 'فشل فك تشفير الصورة'], 400);
            }
        } else {
            return response()->json(['success' => false, 'message' => 'صيغة الصورة غير صالحة'], 400);
        }

        // Ensure target directory exists
        $dir = public_path('uploads/mirror-results');
        File::ensureDirectoryExists($dir);

        $filename = $sessionToken . '_' . time() . '.' . $type;
        $path = $dir . '/' . $filename;
        
        File::put($path, $base64Image);
        $publicPath = 'uploads/mirror-results/' . $filename;

        // Log the result_saved event
        BeautyMirrorEvent::create([
            'session_token' => $sessionToken,
            'event_name' => 'result_saved',
            'metadata' => [
                'image_path' => $publicPath,
                'timestamp' => now()->toIso8601String(),
            ]
        ]);

        return response()->json([
            'success' => true,
            'image_path' => $publicPath,
        ]);
    }

    /**
     * Get clinic specific mirror configurations.
     */
    public function getSettings($clinic_id)
    {
        $clinic = Clinic::findOrFail($clinic_id);

        return response()->json([
            'success' => true,
            'clinic' => [
                'id' => $clinic->id,
                'name' => $clinic->name,
                'primary_color' => $clinic->primary_color,
                'secondary_color' => $clinic->secondary_color,
                'logo_path' => $clinic->logo_path,
                'phone' => $clinic->phone,
                'marketing_services' => $clinic->marketing_services,
            ]
        ]);
    }

    /**
     * Get consolidated analytics for the clinic dashboard.
     */
    public function getAnalytics($clinic_id)
    {
        $clinic = Clinic::findOrFail($clinic_id);

        // 1. Total Sessions
        $totalSessions = BeautyMirrorSession::where('clinic_id', $clinic_id)->count();
        $sessionTokens = BeautyMirrorSession::where('clinic_id', $clinic_id)->pluck('session_token')->toArray();

        // 2. Camera Sessions vs Photo Uploads
        $cameraSessions = BeautyMirrorEvent::whereIn('session_token', $sessionTokens)
            ->where('event_name', 'camera_started')
            ->distinct('session_token')
            ->count();

        $photoUploads = BeautyMirrorEvent::whereIn('session_token', $sessionTokens)
            ->where('event_name', 'photo_uploaded')
            ->distinct('session_token')
            ->count();

        // 3. Completed Simulations (logged simulation_selected)
        $completedSimulations = BeautyMirrorEvent::whereIn('session_token', $sessionTokens)
            ->where('event_name', 'simulation_selected')
            ->distinct('session_token')
            ->count();

        // 4. Leads created via Beauty Mirror
        $leadsQuery = Lead::where('clinic_id', $clinic_id)->where('lead_type', 'beauty_mirror');
        $totalLeads = (clone $leadsQuery)->count();
        $bookings = (clone $leadsQuery)->where('status', 'booked')->count();

        // 5. Conversion Rate (Leads / Sessions)
        $conversionRate = $totalSessions > 0 ? round(($totalLeads / $totalSessions) * 100, 1) : 0;

        // 6. Lead scoring and High Intent Leads count
        $leads = $leadsQuery->orderBy('id', 'desc')->get();
        $highIntentLeads = 0;

        $leadsData = $leads->map(function ($lead) use (&$highIntentLeads) {
            $score = 0;
            if ($lead->session_id) {
                // Fetch events for this session
                $events = BeautyMirrorEvent::where('session_token', $lead->session_id)->pluck('event_name')->toArray();
                
                foreach ($events as $event) {
                    switch ($event) {
                        case 'mirror_opened': $score += 5; break;
                        case 'camera_started': $score += 10; break;
                        case 'photo_uploaded': $score += 10; break;
                        case 'simulation_selected': $score += 15; break;
                        case 'slider_interaction': $score += 10; break;
                        case 'compare_clicked': $score += 10; break;
                        case 'result_saved': $score += 20; break;
                        case 'lead_submitted': $score += 25; break;
                    }
                }
            }

            // Submitting the lead form adds baseline score
            if ($score === 0) {
                $score = 35; // default for submitted lead
            }

            if ($score >= 71) {
                $highIntentLeads++;
                $intent = '🔥 HIGH INTENT';
            } elseif ($score >= 36) {
                $intent = 'MEDIUM INTENT';
            } else {
                $intent = 'LOW INTENT';
            }

            return [
                'id' => $lead->id,
                'name' => $lead->name,
                'phone' => $lead->phone,
                'email' => $lead->email,
                'interest' => $lead->interest,
                'simulation_type' => $lead->simulation_type,
                'status' => $lead->status,
                'score' => $score,
                'intent' => $intent,
                'result_image_path' => $lead->result_image_path,
                'created_at' => $lead->created_at->toDateTimeString(),
            ];
        });

        // 7. Top Interests
        $simEvents = BeautyMirrorEvent::whereIn('session_token', $sessionTokens)
            ->where('event_name', 'simulation_selected')
            ->get();

        $interestCounts = [
            'skin_glow' => 0,
            'lip_enhancement' => 0,
            'cheek_enhancement' => 0,
            'under_eye' => 0,
            'skin_evenness' => 0,
        ];

        $totalInterests = 0;
        foreach ($simEvents as $event) {
            $type = $event->metadata['simulation'] ?? null;
            if ($type && isset($interestCounts[$type])) {
                $interestCounts[$type]++;
                $totalInterests++;
            }
        }

        $topInterests = [];
        $arabicLabels = [
            'skin_glow' => 'نضارة وإشراق البشرة',
            'lip_enhancement' => 'تعديل الشفاه والفيلر',
            'cheek_enhancement' => 'تحديد الخدود والكونتور',
            'under_eye' => 'العناية بالهالات وتحت العين',
            'skin_evenness' => 'توحيد لون ونقاء البشرة',
        ];

        foreach ($interestCounts as $key => $count) {
            $percentage = $totalInterests > 0 ? round(($count / $totalInterests) * 100, 1) : 0;
            $topInterests[] = [
                'key' => $key,
                'label' => $arabicLabels[$key],
                'count' => $count,
                'percentage' => $percentage
            ];
        }

        // Sort by percentage descending
        usort($topInterests, function($a, $b) {
            return $b['percentage'] <=> $a['percentage'];
        });

        return response()->json([
            'success' => true,
            'analytics' => [
                'total_sessions' => $totalSessions,
                'camera_sessions' => $cameraSessions,
                'photo_uploads' => $photoUploads,
                'completed_simulations' => $completedSimulations,
                'total_leads' => $totalLeads,
                'high_intent_leads' => $highIntentLeads,
                'bookings' => $bookings,
                'conversion_rate' => $conversionRate,
                'top_interests' => $topInterests,
                'leads_detail' => $leadsData,
            ]
        ]);
    }
}
