<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DoctorChatSession extends Model
{
    protected $fillable = [
        'clinic_id',
        'doctor_id',
        'session_token',
        'user_name',
        'user_phone',
        'lead_id',
    ];

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(DoctorChatMessage::class, 'chat_session_id');
    }
}
