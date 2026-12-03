<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WomenHealthQuestion extends Model
{
    protected $fillable = [
        'clinic_id',
        'category',
        'question',
        'options',
        'sort_order',
        'active',
    ];

    protected $casts = [
        'options' => 'array',
        'active'  => 'boolean',
    ];

    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }
}
