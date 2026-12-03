<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    protected $fillable = [
        'clinic_id',
        'doctor_id',
        'name',
        'phone',
        'email',
        'interest',
        'selected_service',
        'simulation_type',
        'source',
        'whatsapp_clicked',
        'booking_clicked',
        'session_id',
        'result_image_path',
        'lead_type',
        'data',
        'status'
    ];

    protected $casts = [
        'data' => 'array',
        'whatsapp_clicked' => 'boolean',
        'booking_clicked' => 'boolean',
    ];

    /**
     * Get the clinic that owns this lead.
     */
    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }
}
