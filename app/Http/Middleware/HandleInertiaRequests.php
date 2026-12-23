<?php

namespace App\Http\Middleware;

use App\Models\SchoolClass;
use App\Support\SchoolSettings;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    /**
     * Only public pages are rendered on the server, for search engines.
     * The rest stay out of it, so reset tokens are not passed around.
     *
     * @var list<string>
     */
    protected $withoutSsr = ['login', 'forgot-password', 'reset-password/*', 'app', 'app/*', '_components'];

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
            'origin' => rtrim((string) config('app.url'), '/'),
            'school' => fn () => $this->settings->public(),
            'classes' => fn () => SchoolClass::names(),
            'user' => fn () => $request->user()?->only('name', 'permissions'),
            'status' => fn () => $request->hasSession() ? $request->session()->get('status') : null,
        ];
    }
}
