<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DentalHealthAnswer extends Model
{
    protected $fillable = [
        'session_id',
        'question_id',
        'selected_answer',
        'is_correct',
    ];

    protected $casts = [
        'is_correct' => 'boolean',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(DentalHealthSession::class, 'session_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(DentalQuizQuestion::class, 'question_id');
    }
}
