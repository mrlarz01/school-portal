<?php

namespace App\Providers;

use App\Support\SchoolSettings;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Inertia\ExceptionResponse;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    private const ERROR_PAGES = [403, 404, 419, 429, 500, 503];

    public function register(): void
    {
        $this->app->scoped(SchoolSettings::class);
    }

    public function boot(): void
    {
        RateLimiter::for('admission', fn (Request $request) => Limit::perMinute(10)
            ->by("admission|{$request->ip()}")
            // Back to the form, not to an error page, so no answer is lost.
            ->response(fn () => back()->withErrors(['form' => 'Too many applications were sent from this connection. Wait a minute and try again.'])));

        Model::shouldBeStrict(! $this->app->isProduction());

        Inertia::handleExceptionsUsing(function (ExceptionResponse $response) {
            $status = $response->statusCode();

            // Keep Laravel's detailed error screen while developing.
            if (! in_array($status, self::ERROR_PAGES, true) || ($status === 500 && config('app.debug'))) {
                return null;
            }

            return $response->render('error', ['status' => $status])->withSharedData();
        });
    }
}
