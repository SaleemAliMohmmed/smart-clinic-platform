<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DentalQuizQuestion extends Model
{
    protected $fillable = [
        'quiz_id',
        'question',
        'category',
        'difficulty',
        'options',
        'correct_answer',
        'explanation',
        'sort_order',
        'active',
    ];

    protected $casts = [
        'options' => 'array',
        'active'  => 'boolean',
    ];

    public function quiz(): BelongsTo
    {
        return $this->belongsTo(DentalQuiz::class, 'quiz_id');
    }
}
