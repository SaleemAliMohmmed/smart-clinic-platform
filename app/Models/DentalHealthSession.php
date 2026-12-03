<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class DentalHealthSession extends Model
{
    protected $fillable = [
        'quiz_id',
        'clinic_id',
        'session_uuid',
        'score',
        'total_questions',
        'completion_time_seconds',
        'started_at',
        'completed_at',
        'lead_id',
    ];

    protected $casts = [
        'started_at'   => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function quiz(): BelongsTo
    {
        return $this->belongsTo(DentalQuiz::class, 'quiz_id');
    }

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(DentalHealthAnswer::class, 'session_id');
    }

    public function lead(): HasOne
    {
        return $this->hasOne(DentalHealthLead::class, 'session_id');
    }
}
