<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WomenHealthAnswer extends Model
{
    protected $fillable = [
        'assessment_id',
        'question_id',
        'selected_option',
        'score_earned',
    ];

    public function assessment()
    {
        return $this->belongsTo(WomenHealthAssessment::class, 'assessment_id');
    }

    public function question()
    {
        return $this->belongsTo(WomenHealthQuestion::class, 'question_id');
    }
}
