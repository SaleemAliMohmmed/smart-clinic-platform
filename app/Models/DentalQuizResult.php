<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DentalQuizResult extends Model
{
    protected $fillable = [
        'dental_quiz_session_id',
        'recommended_services',
    ];

    protected $casts = [
        'recommended_services' => 'array',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(DentalQuizSession::class, 'dental_quiz_session_id');
    }
}
