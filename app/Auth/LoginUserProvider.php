<?php

namespace App\Auth;

use App\Models\User;
use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Contracts\Auth\Authenticatable;

/**
 * Understands the "login" credential: an email address or a phone number.
 *
 * It lives here, not in Fortify's authenticateUsing hook, because Fortify's
 * rate limiter also looks users up and would query a "login" column.
 */
class LoginUserProvider extends EloquentUserProvider
{
    /** @param array<string, mixed> $credentials */
    public function retrieveByCredentials(#[\SensitiveParameter] array $credentials): ?Authenticatable
    {
        if (! array_key_exists('login', $credentials)) {
            return parent::retrieveByCredentials($credentials);
        }

        return is_string($credentials['login']) ? User::findForLogin($credentials['login']) : null;
    }
}
