<?php

namespace App\Concerns;

use Closure;
use Illuminate\Support\Facades\DB;

trait ProfileValidationRules
{
    /**
     * Get the validation rules used to validate user profiles.
     *
     * @return array<string, array<int, Closure|string>>
     */
    protected function profileRules(?int $userId = null): array
    {
        return [
            'username' => [
                'required',
                'string',
                'max:45',
                function (string $attribute, mixed $value, Closure $fail) use ($userId): void {
                    $sql = 'SELECT 1 FROM user WHERE username = ?';
                    $bindings = [$value];

                    if ($userId !== null) {
                        $sql .= ' AND iduser <> ?';
                        $bindings[] = $userId;
                    }

                    if (DB::connection('lumina')->select($sql.' LIMIT 1', $bindings) !== []) {
                        $fail('Username sudah digunakan.');
                    }
                },
            ],
        ];
    }
}
