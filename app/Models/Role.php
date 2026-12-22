<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    protected $connection = 'lumina';

    protected $table = 'role';

    protected $primaryKey = 'idrole';

    public $timestamps = false;

    protected $fillable = [
        'nama_role',
    ];

    public function users()
    {
        return $this->hasMany(
            User::class,
            'idrole',
            'idrole'
        );
    }
}
