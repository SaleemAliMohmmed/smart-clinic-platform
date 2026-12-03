<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DoctorChatMessage extends Model
{
    protected $fillable = [
        'chat_session_id',
        'sender',
        'message_content',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(DoctorChatSession::class, 'chat_session_id');
    }
}
