<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Lead;
use App\Models\Clinic;

class LeadController extends Controller
{
    /**
     * Store a newly created lead in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'clinic_id' => 'required|exists:clinics,id',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:50',
            'lead_type' => 'required|string|max:100',
            'data' => 'nullable|array',
        ]);

        Lead::create([
            'clinic_id' => $request->clinic_id,
            'name' => $request->name,
            'phone' => $request->phone,
            'lead_type' => $request->lead_type,
            'data' => $request->data,
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم استلام بياناتك بنجاح، وسنتواصل معك قريباً!'
        ]);
    }
}
