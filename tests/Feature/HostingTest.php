<?php

use App\Models\Branch;
use App\Models\Setting;
use App\Support\SchoolSettings;
use Illuminate\Support\Facades\Route;

beforeEach(function () {
    Route::get('/_visitor', fn () => ['ip' => request()->ip(), 'secure' => request()->isSecure()]);
});

it('ignores forwarded addresses unless a proxy is configured', function () {
    expect(config('trustedproxy.proxies'))->toBeNull();

    $this->get('/_visitor', ['X-Forwarded-For' => '203.0.113.9', 'X-Forwarded-Proto' => 'https'])
        ->assertJson(['ip' => '127.0.0.1', 'secure' => false]);
});

it('reads the visitor address and https from the configured proxy', function () {
    config(['trustedproxy.proxies' => '*']);

    $this->get('/_visitor', ['X-Forwarded-For' => '203.0.113.9', 'X-Forwarded-Proto' => 'https'])
        ->assertJson(['ip' => '203.0.113.9', 'secure' => true]);
});

it('takes the proxy setting from the environment', function () {
    putenv('TRUSTED_PROXIES=*');

    try {
        expect(require config_path('trustedproxy.php'))->toBe(['proxies' => '*']);
    } finally {
        putenv('TRUSTED_PROXIES');
    }
});

it('prepares a release without adding example content', function () {
    $this->artisan('app:release')->assertSuccessful();

    expect(Setting::query()->count())->toBe(0)->and(Branch::query()->count())->toBe(0);
});

it('adds example content to an empty site only when asked', function () {
    $this->artisan('app:release --example-content')->assertSuccessful();

    expect(app(SchoolSettings::class)->get('school_name'))->toBe('Example School')
        ->and(Branch::query()->count())->toBe(2);
});

it('never replaces content a school has entered', function () {
    app(SchoolSettings::class)->set('school_name', 'Real School');

    $this->artisan('app:release --example-content')->assertSuccessful();

    expect(app(SchoolSettings::class)->get('school_name'))->toBe('Real School')
        ->and(Branch::query()->count())->toBe(0);
});
