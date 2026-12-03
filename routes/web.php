<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    if (auth()->user() && auth()->user()->is_super_admin) {
        return redirect()->route('super-admin.dashboard');
    }
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';

use App\Http\Controllers\SuperAdminController;
use App\Http\Controllers\ClinicController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\BeautyMirrorController;
use App\Http\Controllers\DoctorAiController;

Route::post('/leads', [LeadController::class, 'store'])->name('leads.store');

Route::prefix('api/beauty-mirror')->group(function () {
    Route::post('/sessions', [BeautyMirrorController::class, 'startSession'])->name('beauty-mirror.sessions');
    Route::post('/events', [BeautyMirrorController::class, 'logEvent'])->name('beauty-mirror.events');
    Route::post('/save-result', [BeautyMirrorController::class, 'saveResult'])->name('beauty-mirror.save-result');
    Route::get('/settings/{clinic_id}', [BeautyMirrorController::class, 'getSettings'])->name('beauty-mirror.settings');
    Route::get('/analytics/{clinic_id}', [BeautyMirrorController::class, 'getAnalytics'])->name('beauty-mirror.analytics');
});

Route::prefix('api/doctor-ai')->group(function () {
    Route::get('/doctors', [DoctorAiController::class, 'getDoctors'])->name('doctor-ai.doctors');
    Route::post('/sessions', [DoctorAiController::class, 'startSession'])->name('doctor-ai.sessions');
    Route::post('/messages', [DoctorAiController::class, 'sendMessage'])->name('doctor-ai.messages');
    Route::post('/track-lead', [DoctorAiController::class, 'trackLeadCTA'])->name('doctor-ai.track-lead');
});

Route::middleware(['auth', 'super_admin'])->group(function () {
    Route::get('/super-admin/dashboard', [SuperAdminController::class, 'dashboard'])->name('super-admin.dashboard');
    Route::get('/super-admin/clinics', [SuperAdminController::class, 'index'])->name('super-admin.clinics.index');
    Route::get('/super-admin/clinics/create', [SuperAdminController::class, 'create'])->name('super-admin.clinics.create');
    Route::post('/super-admin/clinics', [SuperAdminController::class, 'store'])->name('super-admin.clinics.store');
    Route::post('/super-admin/clinics/generate-ai-prompts', [SuperAdminController::class, 'generateAiPrompts'])->name('super-admin.clinics.generate-ai-prompts');
    Route::get('/super-admin/clinics/{id}/edit', [SuperAdminController::class, 'edit'])->name('super-admin.clinics.edit');
    Route::put('/super-admin/clinics/{id}', [SuperAdminController::class, 'update'])->name('super-admin.clinics.update');
    Route::delete('/super-admin/clinics/{id}', [SuperAdminController::class, 'destroy'])->name('super-admin.clinics.destroy');

    // Services CRUD within Super Admin
    Route::post('/super-admin/clinics/{clinic_id}/services', [SuperAdminController::class, 'storeService'])->name('super-admin.services.store');
    Route::match(['post', 'put'], '/super-admin/clinics/{clinic_id}/services/{id}', [SuperAdminController::class, 'updateService'])->name('super-admin.services.update');
    Route::delete('/super-admin/clinics/{clinic_id}/services/{id}', [SuperAdminController::class, 'destroyService'])->name('super-admin.services.destroy');

    // Team Members CRUD within Super Admin
    Route::post('/super-admin/clinics/{clinic_id}/team', [SuperAdminController::class, 'storeTeamMember'])->name('super-admin.team.store');
    Route::match(['post', 'put'], '/super-admin/clinics/{clinic_id}/team/{id}', [SuperAdminController::class, 'updateTeamMember'])->name('super-admin.team.update');
    Route::delete('/super-admin/clinics/{clinic_id}/team/{id}', [SuperAdminController::class, 'destroyTeamMember'])->name('super-admin.team.destroy');

    // Centralized Marketing Services Management
    Route::get('/super-admin/marketing-services', [SuperAdminController::class, 'marketingIndex'])->name('super-admin.marketing.index');
    Route::post('/super-admin/marketing-services/sync', [SuperAdminController::class, 'marketingSync'])->name('super-admin.marketing.sync');
    Route::get('/super-admin/beauty-mirror/analytics', [SuperAdminController::class, 'mirrorAnalytics'])->name('super-admin.mirror-analytics');
    Route::get('/super-admin/women-health/analytics', [SuperAdminController::class, 'womenHealthAnalytics'])->name('super-admin.women-health-analytics');

    // Branch Management Routes
    Route::get('/super-admin/branches', [SuperAdminController::class, 'branchesIndex'])->name('super-admin.branches.index');
    Route::post('/super-admin/branches', [SuperAdminController::class, 'storeBranch'])->name('super-admin.branches.store');
    Route::match(['post', 'put'], '/super-admin/branches/{id}', [SuperAdminController::class, 'updateBranch'])->name('super-admin.branches.update');
    Route::delete('/super-admin/branches/{id}', [SuperAdminController::class, 'destroyBranch'])->name('super-admin.branches.destroy');
});

// Smile Score API Endpoints
Route::prefix('api/smile')->group(function () {
    Route::post('/analyze', [\App\Http\Controllers\SmileScoreController::class, 'saveAnalysis'])->name('smile.analyze');
    Route::post('/lead', [\App\Http\Controllers\SmileScoreController::class, 'createLead'])->name('smile.lead');
    Route::post('/event', [\App\Http\Controllers\SmileScoreController::class, 'logEvent'])->name('smile.event');
});

// Dental Quiz API Endpoints
Route::prefix('api/dental-quiz')->group(function () {
    Route::post('/complete', [\App\Http\Controllers\DentalQuizController::class, 'complete'])->name('dental-quiz.complete');
    Route::post('/lead', [\App\Http\Controllers\DentalQuizController::class, 'createLead'])->name('dental-quiz.lead');
});

// AI Skin Analysis API Endpoints
use App\Http\Controllers\SkinAnalysisController;
Route::prefix('api/skin-analysis')->group(function () {
    Route::post('/start/{clinic_slug}', [SkinAnalysisController::class, 'start'])->name('skin-analysis.start');
    Route::post('/analyze/{clinic_slug}', [SkinAnalysisController::class, 'analyze'])->name('skin-analysis.analyze');
    Route::post('/lead/{clinic_slug}', [SkinAnalysisController::class, 'lead'])->name('skin-analysis.lead');
    Route::post('/event/{clinic_slug}', [SkinAnalysisController::class, 'logEvent'])->name('skin-analysis.event');
    Route::get('/show/{clinic_slug}/{session_uuid}', [SkinAnalysisController::class, 'show'])->name('skin-analysis.show');
});

// Dental Health Quiz API Endpoints
Route::prefix('api/dental-health-quiz')->group(function () {
    Route::post('/complete', [\App\Http\Controllers\DentalHealthQuizController::class, 'complete'])->name('dental-health-quiz.complete');
    Route::post('/lead', [\App\Http\Controllers\DentalHealthQuizController::class, 'createLead'])->name('dental-health-quiz.lead');
});

// Women's Health Awareness Score API Endpoints
Route::prefix('api/women-health-score')->group(function () {
    Route::post('/start/{clinic_slug}', [\App\Http\Controllers\WomensHealthScoreController::class, 'start'])->name('women-health-score.start');
    Route::post('/submit', [\App\Http\Controllers\WomensHealthScoreController::class, 'submit'])->name('women-health-score.submit');
    Route::post('/lead', [\App\Http\Controllers\WomensHealthScoreController::class, 'createLead'])->name('women-health-score.lead');
    Route::get('/pdf/{lead_id}', [\App\Http\Controllers\WomensHealthScoreController::class, 'downloadPdf'])->name('women-health-score.pdf');
});

Route::group([
    'prefix' => '{clinic_slug}',
    'middleware' => ['clinic']
], function () {
    Route::get('/', [ClinicController::class, 'home'])->name('clinic.home');
    Route::get('/services', [ClinicController::class, 'services'])->name('clinic.services');
    Route::get('/contact', [ClinicController::class, 'contact'])->name('clinic.contact');
    Route::get('/team', [ClinicController::class, 'team'])->name('clinic.team');
    Route::get('/beauty-mirror', [ClinicController::class, 'beautyMirror'])->name('clinic.beauty-mirror');
    Route::get('/smile-score', [\App\Http\Controllers\SmileScoreController::class, 'show'])->name('clinic.smile-score');
    Route::get('/treatment-finder', [\App\Http\Controllers\DentalQuizController::class, 'show'])->name('clinic.treatment-finder');
    Route::get('/health-quiz', [\App\Http\Controllers\DentalHealthQuizController::class, 'show'])->name('clinic.health-quiz');
    Route::get('/women-health-score', [\App\Http\Controllers\WomensHealthScoreController::class, 'show'])->name('clinic.women-health-score');
    
    // Doctor Details & Interactive Booking routes
    Route::get('/doctors/{id}', [ClinicController::class, 'showDoctor'])->name('clinic.doctor.show');
    Route::post('/doctors/{id}/book', [ClinicController::class, 'bookDoctorAppointment'])->name('clinic.doctor.book');
    
    // Chatbot routes
    Route::post('/chat/start', [ChatController::class, 'startSession'])->name('clinic.chat.start');
    Route::post('/chat/send', [ChatController::class, 'sendMessage'])->name('clinic.chat.send');
    Route::post('/chat/expert/start', [ChatController::class, 'startExpertSession'])->name('clinic.chat.expert.start');
    Route::post('/chat/expert/report', [ChatController::class, 'generateExpertReport'])->name('clinic.chat.expert.report');
});
