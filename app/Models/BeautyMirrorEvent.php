<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BeautyMirrorEvent extends Model
{
    protected $fillable = [
        'session_token',
        'event_name',
        'metadata'
    ];

    protected $casts = [
        'metadata' => 'array'
    ];
}
