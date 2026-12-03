<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class DentalQuizSession extends Model
{
    protected $fillable = [
        'clinic_id',
        'session_uuid',
        'status',
        'user_name',
        'user_phone',
        'primary_goal',
    ];

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(DentalQuizAnswer::class);
    }

    public function result(): HasOne
    {
        return $this->hasOne(DentalQuizResult::class);
    }
}
