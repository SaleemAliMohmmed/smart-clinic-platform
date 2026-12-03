<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Doctor extends Model
{
    protected $fillable = [
        'clinic_id',
        'name',
        'title',
        'specialty',
        'experience_years',
        'bio',
        'photo_path',
        'whatsapp_number',
        'booking_url',
        'is_verified',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_verified' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function aiProfile(): HasOne
    {
        return $this->hasOne(DoctorAiProfile::class);
    }

    public function services(): HasMany
    {
        return $this->hasMany(DoctorService::class);
    }

    public function faqs(): HasMany
    {
        return $this->hasMany(DoctorFaq::class)->orderBy('sort_order');
    }

    public function chatSessions(): HasMany
    {
        return $this->hasMany(DoctorChatSession::class);
    }
}
