<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DentalQuizAnswer extends Model
{
    protected $fillable = [
        'dental_quiz_session_id',
        'question_key',
        'selected_options',
    ];

    protected $casts = [
        'selected_options' => 'array',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(DentalQuizSession::class, 'dental_quiz_session_id');
    }
}
