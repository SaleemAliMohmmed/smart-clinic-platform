<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SmileAnalysis extends Model
{
    protected $fillable = [
        'smile_session_id',
        'symmetry_score',
        'color_consistency_score',
        'visible_alignment_score',
        'visibility_score',
        'analysis_version',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
        'symmetry_score' => 'integer',
        'color_consistency_score' => 'integer',
        'visible_alignment_score' => 'integer',
        'visibility_score' => 'integer',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(SmileSession::class, 'smile_session_id');
    }
}
