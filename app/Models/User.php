<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $connection = 'lumina';

    protected $table = 'user';

    protected $primaryKey = 'iduser';

    public $timestamps = false;

    protected $fillable = [
        'username',
        'password',
        'idrole',
    ];

    protected $hidden = [
        'password',
    ];

    // ikut dikirim ke React bersama data user
    protected $appends = ['name'];

    public function getNameAttribute(): string
    {
        return (string) $this->username;
    }

    // tabel user tidak punya kolom remember_token
    public function getRememberTokenName()
    {
        return '';
    }

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    public function role()
    {
        return $this->belongsTo(
            Role::class,
            'idrole',
            'idrole'
        );
    }

    public function isSuperAdmin(): bool
    {
        return (int) $this->idrole === 5;
    }
}
