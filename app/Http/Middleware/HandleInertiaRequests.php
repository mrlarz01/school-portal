<?php

namespace App\Http\Middleware;

use App\Support\SchoolSettings;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function __construct(private readonly SchoolSettings $settings) {}

    /**
     * Everything here is readable in the page source, on every page.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'school' => fn () => $this->settings->public(),
            'user' => fn () => $request->user()?->only('name'),
            'status' => fn () => $request->hasSession() ? $request->session()->get('status') : null,
        ];
    }
}
