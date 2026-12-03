<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WomenHealthLead extends Model
{
    protected $fillable = [
        'assessment_id',
        'clinic_id',
        'lead_id',
        'name',
        'phone',
        'email',
        'score',
        'result_level',
        'pdf_path',
        'whatsapp_url',
        'whatsapp_clicked',
        'booking_clicked',
    ];

    protected $casts = [
        'whatsapp_clicked' => 'boolean',
        'booking_clicked'  => 'boolean',
    ];

    public function assessment()
    {
        return $this->belongsTo(WomenHealthAssessment::class, 'assessment_id');
    }

    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }

    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }
}
