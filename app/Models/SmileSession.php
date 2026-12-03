<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SmileSession extends Model
{
    protected $fillable = [
        'clinic_id',
        'session_uuid',
        'status',
        'image_processed',
        'validation_status',
        'rejection_reason',
        'user_name',
        'user_phone',
    ];

    protected $casts = [
        'image_processed' => 'boolean',
    ];

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function analysis(): HasOne
    {
        return $this->hasOne(SmileAnalysis::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(SmileEvent::class);
    }
}
