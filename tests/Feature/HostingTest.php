<?php

use App\Models\Branch;
use App\Models\Setting;
use App\Support\SchoolSettings;
use Illuminate\Support\ConfigurationUrlParser;
use Illuminate\Support\Facades\Route;

/**
 * Reads a configuration file as if the machine had these environment variables.
 *
 * @param  array<string, string|null>  $variables  null means not set at all
 * @return array<string, mixed>
 */
function configWith(string $file, array $variables): array
{
    [$env, $server, $process] = [$_ENV, $_SERVER, getenv()];

    try {
        foreach ($variables as $name => $value) {
            unset($_ENV[$name], $_SERVER[$name]);
            putenv($value === null ? $name : "{$name}={$value}");
        }

        return require config_path($file);
    } finally {
        [$_ENV, $_SERVER] = [$env, $server];

        foreach (array_keys($variables) as $name) {
            putenv(isset($process[$name]) ? "{$name}={$process[$name]}" : $name);
        }
    }
}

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

it('takes the proxy setting from the environment', function (?string $value, ?string $expected) {
    expect(configWith('trustedproxy.php', ['TRUSTED_PROXIES' => $value]))->toBe(['proxies' => $expected]);
})->with([['*', '*'], ['', null], [null, null]]);

it('finds the database under the name Vercel gives it', function () {
    // The direct address: the lock in app:release does not survive a shared connection.
    $config = configWith('database.php', [
        'DB_URL' => null,
        'DATABASE_URL_UNPOOLED' => 'postgresql://app:pw@db.example/portal?sslmode=require',
    ]);

    expect((new ConfigurationUrlParser)->parseConfiguration($config['connections']['pgsql']))->toMatchArray([
        'driver' => 'pgsql', 'host' => 'db.example', 'database' => 'portal', 'sslmode' => 'require',
    ]);
});

it('never lets tests reach a hosted database', function () {
    expect(config('database.connections.pgsql.url'))->toBeEmpty()
        ->and(configWith('database.php', [
            'DB_URL' => '',
            'DATABASE_URL_UNPOOLED' => 'postgresql://app:pw@db.example/portal',
        ])['connections']['pgsql']['url'])->toBeEmpty();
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

it('gives an example site the example content added since, and keeps what was changed', function () {
    $settings = app(SchoolSettings::class);
    $settings->set('school_name', 'Example School');
    $settings->set('hero_title', 'Changed by hand');

    $this->artisan('app:release --example-content')->assertSuccessful();

    expect($settings->get('hero_image'))->toBe('/images/example/classroom.webp')
        ->and($settings->list('gallery'))->toHaveCount(4)
        ->and($settings->get('hero_title'))->toBe('Changed by hand');
});

it('completes example entries saved before they had more fields, but not entries that were changed', function () {
    $settings = app(SchoolSettings::class);
    $settings->set('school_name', 'Example School');
    $settings->setList('news', [
        ['title' => 'Second term starts', 'date' => '2027-01-11', 'summary' => 'Classes begin at 8:00. Gates open at 7:30.'],
        ['title' => 'Second term starts', 'date' => '2027-01-18', 'summary' => 'Classes begin at 8:00. Gates open at 7:30.'],
    ]);

    $this->artisan('app:release --example-content')->assertSuccessful();

    expect(array_column($settings->list('news'), 'image', 'date'))
        ->toBe(['2027-01-11' => '/images/example/classroom.webp'])
        ->and($settings->list('news'))->toHaveCount(2);
});

it('leaves a site alone when its school has not entered a name yet', function () {
    app(SchoolSettings::class)->set('hero_title', 'Real content');

    $this->artisan('app:release --example-content')->assertSuccessful();

    expect(app(SchoolSettings::class)->get('hero_image'))->toBeNull()
        ->and(Branch::query()->count())->toBe(0);
});

it('never replaces content a school has entered', function () {
    app(SchoolSettings::class)->set('school_name', 'Real School');

    $this->artisan('app:release --example-content')->assertSuccessful();

    expect(app(SchoolSettings::class)->get('school_name'))->toBe('Real School')
        ->and(Branch::query()->count())->toBe(0);
});
