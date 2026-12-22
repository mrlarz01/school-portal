<?php

use Laravel\Fortify\Features;

return [
    'guard' => 'web',
    'passwords' => 'users',

    // One "login" box takes an email address or a phone number.
    'username' => 'login',
    'email' => 'email',
    'lowercase_usernames' => true,

    'home' => '/app',
    'redirects' => ['logout' => '/login'],
    'prefix' => '',
    'domain' => null,
    'views' => true,

    // Both limiters are defined in App\Providers\AuthServiceProvider.
    'middleware' => ['web', 'throttle:recovery'],
    'limiters' => ['login' => 'login'],

    // No registration: staff create accounts (ADR-007).
    'features' => [Features::resetPasswords()],
];
