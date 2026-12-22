<?php

namespace App\Providers;

use App\Support\SchoolSettings;
use Illuminate\Database\Eloquent\Model;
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
