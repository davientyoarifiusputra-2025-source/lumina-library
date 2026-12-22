<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
        ])->validate();

        DB::connection('lumina')->insert(
            'INSERT INTO user (username, password, idrole) VALUES (?, ?, ?)',
            [
                $input['username'],
                Hash::make($input['password']),
                null,
            ]
        );

        $inserted = DB::connection('lumina')->select('SELECT LAST_INSERT_ID() AS id');

        return (new User)->newFromBuilder([
            'iduser' => (int) $inserted[0]->id,
            'username' => $input['username'],
            'idrole' => null,
        ]);
    }
}
