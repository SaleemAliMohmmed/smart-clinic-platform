<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Clinic;
use App\Models\ChatSession;
use App\Models\ChatMessage;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class SuperAdminController extends Controller
{
    /**
     * Display Super Admin Dashboard stats.
     */
    public function dashboard()
    {
        $stats = [
            'total_clinics' => Clinic::count(),
            'total_sessions' => ChatSession::count(),
            'total_messages' => ChatMessage::count(),
        ];

        // Fetch latest 5 chat sessions with clinic name
        $latestSessions = ChatSession::with('clinic')
            ->orderBy('id', 'desc')
            ->limit(5)
            ->get();

        return Inertia::render('SuperAdmin/Dashboard', [
            'stats' => $stats,
            'latestSessions' => $latestSessions,
        ]);
    }

    /**
     * Display all clinics.
     */
    public function index()
    {
        $clinics = Clinic::orderBy('id', 'desc')->get();

        return Inertia::render('SuperAdmin/Clinics/Index', [
            'clinics' => $clinics,
        ]);
    }

    /**
     * Show form to create a new clinic.
     */
    public function create()
    {
        $existingTypes = Clinic::select('clinic_type')->whereNotNull('clinic_type')->distinct()->pluck('clinic_type')->toArray();
        $clinicTypes = array_unique(array_merge(['beauty', 'dental', 'womans_health'], $existingTypes));

        return Inertia::render('SuperAdmin/Clinics/Form', [
            'clinic' => null,
            'clinicTypes' => $clinicTypes,
        ]);
    }

    /**
     * Store a new clinic.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:100|unique:clinics,slug|regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
            'logo' => 'nullable|image|max:2048', // Max 2MB
            'primary_color' => ['required', 'string', 'regex:/^#[a-fA-F0-9]{6}$/'],
            'secondary_color' => ['required', 'string', 'regex:/^#[a-fA-F0-9]{6}$/'],
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:150',
            'address' => 'nullable|string|max:500',
            'hero_title' => 'nullable|string|max:255',
            'hero_subtitle' => 'nullable|string',
            'hero_image' => 'nullable|image|max:4096',
            'quick_ai_prompt' => 'nullable|string',
            'smart_ai_prompt' => 'nullable|string',
            'ai_model' => 'nullable|string|max:100',
            'ai_temperature' => 'nullable|numeric|between:0,2',
            'terms_conditions_text' => 'nullable|string',
            'clinic_type' => 'nullable|string|max:255',
            'clinic_types' => 'nullable|array',
        ], [
            'slug.regex' => 'يجب أن يتكون الرابط اللطيف من أحرف صغيرة وأرقام وشرطات فقط بدون مسافات (مثال: clinic-x).',
            'primary_color.regex' => 'يجب إدخال اللون الأساسي بصيغة الستة عشرية الصحيحة (مثال: #3B82F6).',
            'secondary_color.regex' => 'يجب إدخال اللون الثانوي بصيغة الستة عشرية الصحيحة (مثال: #1D4ED8).',
        ]);

        $logoPath = null;
        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/logos'), $filename);
            $logoPath = '/uploads/logos/' . $filename;
        }

        $heroImagePath = null;
        if ($request->hasFile('hero_image')) {
            $file = $request->file('hero_image');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/hero'), $filename);
            $heroImagePath = '/uploads/hero/' . $filename;
        }

        $clinicTypeStr = 'beauty';
        if ($request->has('clinic_types') && is_array($request->clinic_types)) {
            $types = array_filter(array_map('trim', $request->clinic_types));
            $clinicTypeStr = !empty($types) ? implode(',', $types) : 'beauty';
        } else if ($request->filled('clinic_type')) {
            $clinicTypeStr = $request->clinic_type;
        }

        Clinic::create([
            'name' => $request->name,
            'slug' => $request->slug,
            'logo_path' => $logoPath,
            'hero_title' => $request->hero_title,
            'hero_subtitle' => $request->hero_subtitle,
            'hero_image_path' => $heroImagePath,
            'primary_color' => $request->primary_color,
            'secondary_color' => $request->secondary_color,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'quick_ai_prompt' => $request->quick_ai_prompt,
            'smart_ai_prompt' => $request->smart_ai_prompt,
            'ai_model' => $request->ai_model ?? 'gemini-2.5-flash',
            'ai_temperature' => $request->ai_temperature ?? 0.7,
            'terms_conditions_text' => $request->terms_conditions_text,
            'clinic_type' => $clinicTypeStr,
            'marketing_services' => [],
        ]);

        return redirect()->route('super-admin.clinics.index')->with('success', 'تم إضافة العيادة بنجاح.');
    }

    /**
     * Show form to edit an existing clinic.
     */
    public function edit($id)
    {
        $clinic = Clinic::with(['services', 'teamMembers', 'doctors'])->findOrFail($id);
        
        // Merge doctors & teamMembers for unified doctor management in SuperAdmin
        $allDoctors = $clinic->teamMembers->concat($clinic->doctors)->unique('id')->values();
        $clinic->setRelation('teamMembers', $allDoctors);

        $existingTypes = Clinic::select('clinic_type')->whereNotNull('clinic_type')->distinct()->pluck('clinic_type')->toArray();
        $clinicTypes = array_unique(array_merge(['beauty', 'dental', 'womans_health'], $existingTypes));

        return Inertia::render('SuperAdmin/Clinics/Form', [
            'clinic' => $clinic,
            'clinicTypes' => $clinicTypes,
        ]);
    }

    /**
     * Update an existing clinic.
     */
    public function update(Request $request, $id)
    {
        $clinic = Clinic::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:100|regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/|unique:clinics,slug,' . $clinic->id,
            'logo' => 'nullable|image|max:2048',
            'primary_color' => ['required', 'string', 'regex:/^#[a-fA-F0-9]{6}$/'],
            'secondary_color' => ['required', 'string', 'regex:/^#[a-fA-F0-9]{6}$/'],
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:150',
            'address' => 'nullable|string|max:500',
            'hero_title' => 'nullable|string|max:255',
            'hero_subtitle' => 'nullable|string',
            'hero_image' => 'nullable|image|max:4096',
            'quick_ai_prompt' => 'nullable|string',
            'smart_ai_prompt' => 'nullable|string',
            'ai_model' => 'nullable|string|max:100',
            'ai_temperature' => 'nullable|numeric|between:0,2',
            'terms_conditions_text' => 'nullable|string',
            'clinic_type' => 'nullable|string|max:255',
            'clinic_types' => 'nullable|array',
        ], [
            'slug.regex' => 'يجب أن يتكون الرابط اللطيف من أحرف صغيرة وأرقام وشرطات فقط بدون مسافات (مثال: clinic-x).',
            'primary_color.regex' => 'يجب إدخال اللون الأساسي بصيغة الستة عشرية الصحيحة (مثال: #3B82F6).',
            'secondary_color.regex' => 'يجب إدخال اللون الثانوي بصيغة الستة عشرية الصحيحة (مثال: #1D4ED8).',
        ]);

        $logoPath = $clinic->logo_path;
        if ($request->hasFile('logo')) {
            // Delete old logo if exists
            if ($clinic->logo_path && File::exists(public_path($clinic->logo_path))) {
                File::delete(public_path($clinic->logo_path));
            }

            $file = $request->file('logo');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/logos'), $filename);
            $logoPath = '/uploads/logos/' . $filename;
        }

        $heroImagePath = $clinic->hero_image_path;
        if ($request->hasFile('hero_image')) {
            // Delete old hero image if exists
            if ($clinic->hero_image_path && File::exists(public_path($clinic->hero_image_path))) {
                File::delete(public_path($clinic->hero_image_path));
            }

            $file = $request->file('hero_image');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/hero'), $filename);
            $heroImagePath = '/uploads/hero/' . $filename;
        }

        $clinicTypeStr = $clinic->clinic_type ?? 'beauty';
        if ($request->has('clinic_types') && is_array($request->clinic_types)) {
            $types = array_filter(array_map('trim', $request->clinic_types));
            $clinicTypeStr = !empty($types) ? implode(',', $types) : 'beauty';
        } else if ($request->filled('clinic_type')) {
            $clinicTypeStr = $request->clinic_type;
        }

        $clinic->update([
            'name' => $request->name,
            'slug' => $request->slug,
            'logo_path' => $logoPath,
            'hero_title' => $request->hero_title,
            'hero_subtitle' => $request->hero_subtitle,
            'hero_image_path' => $heroImagePath,
            'primary_color' => $request->primary_color,
            'secondary_color' => $request->secondary_color,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'quick_ai_prompt' => $request->quick_ai_prompt,
            'smart_ai_prompt' => $request->smart_ai_prompt,
            'ai_model' => $request->ai_model ?? 'gemini-2.5-flash',
            'ai_temperature' => $request->ai_temperature ?? 0.7,
            'terms_conditions_text' => $request->terms_conditions_text,
            'clinic_type' => $clinicTypeStr,
        ]);

        return redirect()->route('super-admin.clinics.index')->with('success', 'تم تحديث بيانات العيادة بنجاح.');
    }

    /**
     * Delete an existing clinic.
     */
    public function destroy($id)
    {
        $clinic = Clinic::findOrFail($id);

        // Delete logo file from public dir if exists
        if ($clinic->logo_path && File::exists(public_path($clinic->logo_path))) {
            File::delete(public_path($clinic->logo_path));
        }

        // Delete all child logos/images from disk first
        foreach ($clinic->services as $service) {
            if ($service->icon_path && File::exists(public_path($service->icon_path))) {
                File::delete(public_path($service->icon_path));
            }
        }
        foreach ($clinic->teamMembers as $member) {
            if ($member->image_path && File::exists(public_path($member->image_path))) {
                File::delete(public_path($member->image_path));
            }
        }

        $clinic->delete();

        return redirect()->route('super-admin.clinics.index')->with('success', 'تم حذف العيادة بنجاح.');
    }

    // ==========================================
    // SERVICES CRUD METHODS
    // ==========================================

    public function storeService(Request $request, $clinic_id)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'icon' => 'nullable|image|max:2048',
            'is_active' => 'required|boolean',
        ]);

        $iconPath = null;
        if ($request->hasFile('icon')) {
            $file = $request->file('icon');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/services'), $filename);
            $iconPath = '/uploads/services/' . $filename;
        }

        \App\Models\Service::create([
            'clinic_id' => $clinic_id,
            'title' => $request->title,
            'description' => $request->description,
            'icon_path' => $iconPath,
            'is_active' => $request->is_active,
        ]);

        return redirect()->back()->with('success', 'تم إضافة الخدمة بنجاح.');
    }

    public function updateService(Request $request, $clinic_id, $id)
    {
        $service = \App\Models\Service::findOrFail($id);

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'icon' => 'nullable|image|max:2048',
            'is_active' => 'required|boolean',
        ]);

        $iconPath = $service->icon_path;
        if ($request->hasFile('icon')) {
            // Delete old icon if exists
            if ($service->icon_path && File::exists(public_path($service->icon_path))) {
                File::delete(public_path($service->icon_path));
            }

            $file = $request->file('icon');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/services'), $filename);
            $iconPath = '/uploads/services/' . $filename;
        }

        $service->update([
            'title' => $request->title,
            'description' => $request->description,
            'icon_path' => $iconPath,
            'is_active' => $request->is_active,
        ]);

        return redirect()->back()->with('success', 'تم تحديث الخدمة بنجاح.');
    }

    public function destroyService($clinic_id, $id)
    {
        $service = \App\Models\Service::findOrFail($id);

        if ($service->icon_path && File::exists(public_path($service->icon_path))) {
            File::delete(public_path($service->icon_path));
        }

        $service->delete();

        return redirect()->back()->with('success', 'تم حذف الخدمة بنجاح.');
    }

    // ==========================================
    // TEAM MEMBERS CRUD METHODS
    // ==========================================

    public function storeTeamMember(Request $request, $clinic_id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'specialty' => 'required|string|max:255',
            'experience_years' => 'nullable|integer|min:0|max:80',
            'bio' => 'nullable|string|max:1000',
            'image' => 'nullable|image|max:2048',
            'is_active' => 'required|boolean',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/team'), $filename);
            $imagePath = '/uploads/team/' . $filename;
        }

        \App\Models\TeamMember::create([
            'clinic_id' => $clinic_id,
            'name' => $request->name,
            'specialty' => $request->specialty,
            'experience_years' => $request->experience_years,
            'bio' => $request->bio,
            'image_path' => $imagePath,
            'is_active' => $request->is_active,
        ]);

        return redirect()->back()->with('success', 'تم إضافة عضو الفريق بنجاح.');
    }

    public function updateTeamMember(Request $request, $clinic_id, $id)
    {
        $member = \App\Models\TeamMember::find($id);
        
        // If not found in TeamMember table, try Doctor table
        if (!$member) {
            $doctor = \App\Models\Doctor::findOrFail($id);
            $request->validate([
                'name' => 'required|string|max:255',
                'specialty' => 'required|string|max:255',
                'experience_years' => 'nullable|integer|min:0|max:80',
                'bio' => 'nullable|string|max:1000',
                'image' => 'nullable|image|max:2048',
                'is_active' => 'required|boolean',
            ]);

            $imagePath = $doctor->photo_path;
            if ($request->hasFile('image')) {
                if ($doctor->photo_path && File::exists(public_path($doctor->photo_path))) {
                    File::delete(public_path($doctor->photo_path));
                }
                $file = $request->file('image');
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $file->move(public_path('uploads/team'), $filename);
                $imagePath = '/uploads/team/' . $filename;
            }

            $doctor->update([
                'name' => $request->name,
                'specialty' => $request->specialty,
                'experience_years' => $request->experience_years,
                'bio' => $request->bio,
                'photo_path' => $imagePath,
                'is_active' => $request->is_active,
            ]);

            return redirect()->back()->with('success', 'تم تحديث بيانات الطبيب بنجاح.');
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'specialty' => 'required|string|max:255',
            'experience_years' => 'nullable|integer|min:0|max:80',
            'bio' => 'nullable|string|max:1000',
            'image' => 'nullable|image|max:2048',
            'is_active' => 'required|boolean',
        ]);

        $imagePath = $member->image_path;
        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($member->image_path && File::exists(public_path($member->image_path))) {
                File::delete(public_path($member->image_path));
            }

            $file = $request->file('image');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads/team'), $filename);
            $imagePath = '/uploads/team/' . $filename;
        }

        $member->update([
            'name' => $request->name,
            'specialty' => $request->specialty,
            'experience_years' => $request->experience_years,
            'bio' => $request->bio,
            'image_path' => $imagePath,
            'is_active' => $request->is_active,
        ]);

        return redirect()->back()->with('success', 'تم تحديث بيانات عضو الفريق بنجاح.');
    }

    public function destroyTeamMember($clinic_id, $id)
    {
        $member = \App\Models\TeamMember::findOrFail($id);

        if ($member->image_path && File::exists(public_path($member->image_path))) {
            File::delete(public_path($member->image_path));
        }

        $member->delete();

        return redirect()->back()->with('success', 'تم حذف عضو الفريق بنجاح.');
    }

    /**
     * Display all marketing services and their mapped clinics.
     */
    public function marketingIndex()
    {
        $clinics = Clinic::orderBy('id', 'desc')->get();

        $marketingServices = [
            [
                'key' => 'beauty_quiz',
                'title' => 'اختبار "ما هو الإجراء التجميلي المناسب لي؟" (Beauty Quiz)',
                'description' => 'استبيان تفاعلي قصير يحدد المشاكل والحلول المقترحة للبشرة والملامح ويجمع بيانات المرضى كـ Leads.',
                'clinic_type' => 'beauty'
            ],
            [
                'key' => 'smile_makeover',
                'title' => 'صانع الابتسامة الرقمي التفاعلي (Smile Makeover)',
                'description' => 'محاكاة تبييض الأسنان وتأثير الفينير وتقويم الأسنان وتعديل شكل الابتسامة.',
                'clinic_type' => 'dental'
            ],
            [
                'key' => 'fertility_hub',
                'title' => 'مستشار التخطيط الذكي وحاسبة الخصوبة (Fertility & Motherhood)',
                'description' => 'حاسبة الخصوبة وأيام التبويض ومخطط الحمل ومقيّم نسب نجاح أطفال الأنابيب.',
                'clinic_type' => 'womans_health'
            ],
            [
                'key' => 'women_health_score',
                'title' => '🌸 مؤشر الوعي والعناية بصحة المرأة (Women\'s Health Awareness Score)',
                'description' => 'تقييم توعوي تفاعلي من 8 أسئلة يقيس مستوى الوعي والعناية الذاتية بصحة المرأة مع تقرير PDF ورابط WhatsApp.',
                'clinic_type' => 'womans_health'
            ],
            [
                'key' => 'beauty_mirror',
                'title' => 'مرآة التجميل الذكية تفاعلياً (AI Beauty Mirror)',
                'description' => 'محاكاة بصرية ثلاثية الأبعاد تعتمد على تتبع ملامح الوجه وحقن الشفاه والخدود بالبوتكس وفيلر نضارة البشرة مع جمع Leads.',
                'clinic_type' => 'beauty'
            ],
            [
                'key' => 'ai_skin_analysis',
                'title' => '🧴 تحليل الجلد والبشرة بالذكاء الاصطناعي (AI Skin Analysis)',
                'description' => 'أداة تسويقية تفاعلية حصرية لعيادات التجميل والجلدية لتحليل المؤشرات البصرية للجلد والبشرة بالذكاء الاصطناعي واكتشاف الوجه وتوليد العملاء (Leads).',
                'clinic_type' => 'beauty'
            ],
        ];

        return Inertia::render('SuperAdmin/MarketingServices/Index', [
            'clinics' => $clinics,
            'marketingServices' => $marketingServices,
        ]);
    }

    /**
     * Sync marketing services settings across clinics.
     */
    public function marketingSync(Request $request)
    {
        $request->validate([
            'mappings' => 'required|array',
        ]);

        $mappings = $request->input('mappings', []);

        $clinics = Clinic::all();

        foreach ($clinics as $clinic) {
            $enabledServices = [];
            foreach ($mappings as $serviceKey => $clinicIds) {
                if (is_array($clinicIds) && in_array($clinic->id, $clinicIds)) {
                    $enabledServices[] = $serviceKey;
                }
            }
            // Update clinic with enabled services
            $clinic->marketing_services = $enabledServices;
            $clinic->save();
        }

        return redirect()->back()->with('success', 'تم تحديث مصفوفة الخدمات التسويقية المربوطة بالعيادات بنجاح.');
    }

    /**
     * Display analytics for Women's Health Awareness Score.
     */
    public function womenHealthAnalytics(Request $request)
    {
        $clinicId = $request->query('clinic_id');

        $assessmentQuery = \App\Models\WomenHealthAssessment::query();
        $leadQuery = \App\Models\WomenHealthLead::query();

        if ($clinicId) {
            $assessmentQuery->where('clinic_id', $clinicId);
            $leadQuery->where('clinic_id', $clinicId);
        }

        $totalStarted = (clone $assessmentQuery)->count();
        $totalCompleted = (clone $assessmentQuery)->whereNotNull('completed_at')->count();
        $averageScore = (int) round((clone $assessmentQuery)->whereNotNull('completed_at')->avg('score') ?? 0);
        $totalLeads = (clone $leadQuery)->count();
        $pdfDownloads = (clone $leadQuery)->whereNotNull('pdf_path')->count();
        $whatsappSent = (clone $leadQuery)->where('whatsapp_clicked', true)->count();
        $bookingClicks = (clone $leadQuery)->where('booking_clicked', true)->count();
        
        $conversionRate = $totalStarted > 0 ? round(($totalLeads / $totalStarted) * 100, 1) : 0;

        $leads = (clone $leadQuery)->with('clinic')->orderBy('id', 'desc')->take(100)->get();
        $clinics = Clinic::orderBy('name')->get();

        return Inertia::render('SuperAdmin/MarketingServices/WomenHealthAnalytics', [
            'clinics' => $clinics,
            'selectedClinicId' => $clinicId,
            'analytics' => [
                'totalStarted'   => $totalStarted,
                'totalCompleted' => $totalCompleted,
                'averageScore'   => $averageScore,
                'totalLeads'     => $totalLeads,
                'pdfDownloads'   => $pdfDownloads,
                'whatsappSent'   => $whatsappSent,
                'bookingClicks'  => $bookingClicks,
                'conversionRate' => $conversionRate,
                'leads'          => $leads,
            ]
        ]);
    }

    /**
     * Display AI Beauty Mirror analytics dashboard.
     */
    public function mirrorAnalytics()
    {
        $clinics = Clinic::orderBy('id', 'desc')->get();

        return Inertia::render('SuperAdmin/MarketingServices/MirrorAnalytics', [
            'clinics' => $clinics,
        ]);
    }

    /**
     * Display Branch Management list and form.
     */
    public function branchesIndex(Request $request)
    {
        $clinicId = $request->query('clinic_id');

        $query = \App\Models\Branch::with('clinic')->orderBy('sort_order', 'asc')->orderBy('id', 'desc');

        if ($clinicId) {
            $query->where('clinic_id', $clinicId);
        }

        $branches = $query->get();
        $clinics = Clinic::orderBy('name', 'asc')->get();

        return Inertia::render('SuperAdmin/Branches/Index', [
            'branches' => $branches,
            'clinics'  => $clinics,
            'selectedClinicId' => $clinicId,
        ]);
    }

    /**
     * Store a new branch.
     */
    public function storeBranch(Request $request)
    {
        $request->validate([
            'clinic_id'       => 'required|exists:clinics,id',
            'name'            => 'required|string|max:255',
            'city'            => 'required|string|max:100',
            'address'         => 'required|string|max:500',
            'hours'           => 'nullable|string|max:255',
            'phone'           => 'nullable|string|max:50',
            'google_maps_url' => 'nullable|string',
            'image'           => 'nullable|image|max:3072',
            'is_open_now'     => 'boolean',
            'is_active'       => 'boolean',
            'sort_order'      => 'integer',
        ], [
            'clinic_id.required' => 'يرجى اختيار العيادة المرتبطة بالفرع.',
            'name.required'      => 'يرجى كتابة اسم الفرع.',
            'city.required'      => 'يرجى كتابة اسم المدينة.',
            'address.required'   => 'يرجى كتابة عنوان الفرع.',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $fileName = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('storage/branches'), $fileName);
            $imagePath = 'storage/branches/' . $fileName;
        }

        \App\Models\Branch::create([
            'clinic_id'       => $request->clinic_id,
            'name'            => $request->name,
            'city'            => $request->city,
            'address'         => $request->address,
            'hours'           => $request->hours ?: 'السبت - الخميس: 9 ص - 9 م',
            'phone'           => $request->phone,
            'google_maps_url' => $request->google_maps_url,
            'image_path'      => $imagePath,
            'is_open_now'     => $request->boolean('is_open_now', true),
            'is_active'       => $request->boolean('is_active', true),
            'sort_order'      => $request->input('sort_order', 1),
        ]);

        return redirect()->back()->with('success', 'تمت إضافة الفرع بنجاح.');
    }

    /**
     * Update an existing branch.
     */
    public function updateBranch(Request $request, $id)
    {
        $branch = \App\Models\Branch::findOrFail($id);

        $request->validate([
            'clinic_id'       => 'required|exists:clinics,id',
            'name'            => 'required|string|max:255',
            'city'            => 'required|string|max:100',
            'address'         => 'required|string|max:500',
            'hours'           => 'nullable|string|max:255',
            'phone'           => 'nullable|string|max:50',
            'google_maps_url' => 'nullable|string',
            'image'           => 'nullable|image|max:3072',
            'is_open_now'     => 'boolean',
            'is_active'       => 'boolean',
            'sort_order'      => 'integer',
        ]);

        $imagePath = $branch->image_path;
        if ($request->hasFile('image')) {
            if ($imagePath && File::exists(public_path($imagePath))) {
                File::delete(public_path($imagePath));
            }
            $file = $request->file('image');
            $fileName = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('storage/branches'), $fileName);
            $imagePath = 'storage/branches/' . $fileName;
        }

        $branch->update([
            'clinic_id'       => $request->clinic_id,
            'name'            => $request->name,
            'city'            => $request->city,
            'address'         => $request->address,
            'hours'           => $request->hours ?: 'السبت - الخميس: 9 ص - 9 م',
            'phone'           => $request->phone,
            'google_maps_url' => $request->google_maps_url,
            'image_path'      => $imagePath,
            'is_open_now'     => $request->boolean('is_open_now', true),
            'is_active'       => $request->boolean('is_active', true),
            'sort_order'      => $request->input('sort_order', 1),
        ]);

        return redirect()->back()->with('success', 'تم تحديث بيانات الفرع بنجاح.');
    }

    /**
     * Delete a branch.
     */
    public function destroyBranch($id)
    {
        $branch = \App\Models\Branch::findOrFail($id);

        if ($branch->image_path && File::exists(public_path($branch->image_path))) {
            File::delete(public_path($branch->image_path));
        }

        $branch->delete();

        return redirect()->back()->with('success', 'تم حذف الفرع بنجاح.');
    }

    /**
     * Generate AI consultation system prompts using Gemini AI.
     */
    public function generateAiPrompts(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'clinic_types' => 'nullable',
            'ai_model' => 'nullable|string',
        ]);

        $aiService = app(\App\Services\AiConsultationService::class);
        $prompts = $aiService->generatePromptsForClinic([
            'name' => $request->name,
            'clinic_types' => $request->clinic_types ?? ['beauty'],
            'ai_model' => $request->ai_model ?? 'gemini-2.5-flash',
        ]);

        return response()->json([
            'success' => true,
            'quick_ai_prompt' => $prompts['quick_ai_prompt'],
            'smart_ai_prompt' => $prompts['smart_ai_prompt'],
        ]);
    }
}
