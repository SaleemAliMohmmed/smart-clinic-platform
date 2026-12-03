<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SmileEvent extends Model
{
    protected $fillable = [
        'smile_session_id',
        'event',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(SmileSession::class, 'smile_session_id');
    }
}
