<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DoctorAiProfile extends Model
{
    protected $fillable = [
        'doctor_id',
        'welcome_message',
        'ai_personality',
        'preparation_info',
        'aftercare_info',
        'clinic_policies',
    ];

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }
}
