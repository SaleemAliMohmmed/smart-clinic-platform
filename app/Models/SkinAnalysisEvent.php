<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SkinAnalysisEvent extends Model
{
    protected $fillable = [
        'skin_analysis_id',
        'clinic_id',
        'event',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    public function skinAnalysis(): BelongsTo
    {
        return $this->belongsTo(SkinAnalysis::class);
    }

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }
}
