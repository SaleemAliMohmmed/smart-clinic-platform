<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WomenHealthAssessment extends Model
{
    protected $fillable = [
        'clinic_id',
        'session_uuid',
        'score',
        'result_level',
        'dimension_scores',
        'completion_time_seconds',
        'started_at',
        'completed_at',
        'lead_id',
    ];

    protected $casts = [
        'dimension_scores' => 'array',
        'started_at'       => 'datetime',
        'completed_at'     => 'datetime',
    ];

    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }

    public function answers()
    {
        return $this->hasMany(WomenHealthAnswer::class, 'assessment_id');
    }

    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }

    public function womenHealthLead()
    {
        return $this->hasOne(WomenHealthLead::class, 'assessment_id');
    }
}
