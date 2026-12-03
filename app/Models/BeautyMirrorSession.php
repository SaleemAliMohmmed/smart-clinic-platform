<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BeautyMirrorSession extends Model
{
    protected $fillable = [
        'clinic_id',
        'session_token',
        'device_info'
    ];

    /**
     * Get the clinic that owns this session.
     */
    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }
}
