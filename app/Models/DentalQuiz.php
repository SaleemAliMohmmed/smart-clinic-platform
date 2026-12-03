<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DentalQuiz extends Model
{
    protected $fillable = [
        'clinic_id',
        'title',
        'description',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
    ];

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(DentalQuizQuestion::class, 'quiz_id')->orderBy('sort_order', 'asc');
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(DentalHealthSession::class, 'quiz_id');
    }
}
