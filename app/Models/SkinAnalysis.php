<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SkinAnalysis extends Model
{
    protected $fillable = [
        'clinic_id',
        'session_uuid',
        'image_path',
        'status',
        'rejection_reason',
        'overall_score',
        'analysis_result',
        'user_name',
        'user_phone',
        'whatsapp_clicked',
        'booking_clicked',
    ];

    protected $casts = [
        'analysis_result'  => 'array',
        'overall_score'    => 'integer',
        'whatsapp_clicked' => 'boolean',
        'booking_clicked'  => 'boolean',
    ];

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(SkinAnalysisEvent::class);
    }
}
