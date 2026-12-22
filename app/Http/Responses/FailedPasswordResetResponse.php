<?php

namespace App\Http\Responses;

use Illuminate\Http\RedirectResponse;
use Laravel\Fortify\Contracts\FailedPasswordResetResponse as Contract;

/** The same answer for a bad link, an expired link and an unknown account. */
class FailedPasswordResetResponse implements Contract
{
    public function toResponse($request): RedirectResponse
    {
        return back()->withErrors(['email' => __('passwords.token')]);
    }
}
