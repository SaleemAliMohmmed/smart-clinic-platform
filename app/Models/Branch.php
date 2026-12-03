<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    protected $fillable = [
        'clinic_id',
        'name',
        'city',
        'address',
        'hours',
        'phone',
        'google_maps_url',
        'image_path',
        'is_open_now',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_open_now' => 'boolean',
        'is_active'   => 'boolean',
        'sort_order'  => 'integer',
    ];

    /**
     * Get the clinic that owns this branch.
     */
    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }
}
