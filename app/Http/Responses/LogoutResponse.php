<?php

namespace App\Http\Responses;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LogoutResponse as Contract;

/** Makes the pages kept for the browser's Back button unreadable. */
class LogoutResponse implements Contract
{
    public function toResponse($request): RedirectResponse
    {
        Inertia::clearHistory();

        return redirect('/login');
    }
}
