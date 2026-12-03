<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DentalHealthLead extends Model
{
    protected $fillable = [
        'session_id',
        'clinic_id',
        'name',
        'phone',
        'email',
        'consent',
        'source',
    ];

    protected $casts = [
        'consent' => 'boolean',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(DentalHealthSession::class, 'session_id');
    }

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }
}
