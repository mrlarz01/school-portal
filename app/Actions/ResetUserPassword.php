<?php

namespace App\Actions;

use Illuminate\Foundation\Auth\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Contracts\ResetsUserPasswords;

class ResetUserPassword implements ResetsUserPasswords
{
    /** @param array<string, mixed> $input */
    public function reset(User $user, #[\SensitiveParameter] array $input): void
    {
        /** @var array{password: string} $validated */
        $validated = Validator::make($input, [
            // bcrypt ignores everything after 72 bytes.
            'password' => ['required', 'string', Password::min(10)->max(72), 'confirmed'],
        ])->validate();

        $user->forceFill(['password' => $validated['password']])->save();
    }
}
