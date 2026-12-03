<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

use App\Models\Clinic;
use Inertia\Inertia;

class ClinicMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $clinicSlug = $request->route('clinic_slug');

        if (!$clinicSlug) {
            abort(404);
        }

        $clinic = Clinic::where('slug', $clinicSlug)->first();

        if (!$clinic) {
            abort(404, 'Clinic not found');
        }

        // Share clinic data globally with Inertia.js (React)
        Inertia::share('clinic', $clinic);

        // Share clinic data globally with Blade templates
        view()->share('clinic', $clinic);

        // Put the clinic model in request attributes for controller usage
        $request->attributes->set('clinic', $clinic);

        return $next($request);
    }
}
