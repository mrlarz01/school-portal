<?php

namespace App\Providers;

use App\Actions\ResetUserPassword;
use App\Auth\LoginUserProvider;
use App\Enums\Permission;
use App\Http\Responses\FailedPasswordResetResponse;
use App\Http\Responses\LogoutResponse;
use App\Http\Responses\PasswordResetLinkResponse;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\FailedPasswordResetLinkRequestResponse;
use Laravel\Fortify\Contracts\FailedPasswordResetResponse as FailedPasswordResetResponseContract;
use Laravel\Fortify\Contracts\LogoutResponse as LogoutResponseContract;
use Laravel\Fortify\Contracts\SuccessfulPasswordResetLinkRequestResponse;
use Laravel\Fortify\Fortify;

class AuthServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Auth::provider('login', fn (Application $app, array $config) => new LoginUserProvider($app->make('hash'), $config['model']));

        foreach (Permission::cases() as $permission) {
            Gate::define($permission->value, fn (User $user) => $user->hasPermission($permission));
        }

        // Bound here, after Fortify's own defaults, so that these win.
        $this->app->bind(SuccessfulPasswordResetLinkRequestResponse::class, PasswordResetLinkResponse::class);
        $this->app->bind(FailedPasswordResetLinkRequestResponse::class, PasswordResetLinkResponse::class);
        $this->app->bind(FailedPasswordResetResponseContract::class, FailedPasswordResetResponse::class);

        $this->app->bind(LogoutResponseContract::class, LogoutResponse::class);

        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);

        Fortify::loginView(fn () => Inertia::render('auth/login'));
        Fortify::requestPasswordResetLinkView(fn () => Inertia::render('auth/forgot-password'));
        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'token' => (string) $request->route('token'),
            'email' => $request->string('email')->toString(),
        ]));

        $this->defineRateLimits();
    }

    private function defineRateLimits(): void
    {
        // Runs before validation, so the input may be anything.
        RateLimiter::for('login', function (Request $request) {
            $login = $request->input('login');
            $account = is_string($login) ? User::normaliseLogin($login) : '';

            // A school often shares one address, so successful sign-ins do not
            // use up the limit that stops one address guessing many accounts.
            return [
                Limit::perMinute(5)->by("login|{$account}|{$request->ip()}"),
                Limit::perMinute(20)->by("login|{$request->ip()}")->after(fn () => Auth::guest()),
                Limit::perMinute(120)->by("login-all|{$request->ip()}"),
            ];
        });

        RateLimiter::for('recovery', fn (Request $request) => match (true) {
            $request->isMethod('POST') && $request->is('forgot-password') => Limit::perMinute(6)->by("forgot|{$request->ip()}"),
            $request->isMethod('POST') && $request->is('reset-password') => Limit::perMinute(60)->by("reset|{$request->ip()}"),
            default => Limit::none(),
        });
    }
}
