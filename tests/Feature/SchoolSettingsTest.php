<?php

use App\Models\Setting;
use App\Support\SchoolSettings;
use Illuminate\Support\Facades\DB;

function settings(): SchoolSettings
{
    app()->forgetScopedInstances();

    return app(SchoolSettings::class);
}

it('falls back to defaults when nothing is stored', function () {
    expect(settings()->get('school_name'))->toBe('Example School');
});

it('stores and returns a value', function () {
    settings()->set('school_name', 'Hill View Academy');

    expect(settings()->get('school_name'))->toBe('Hill View Academy');
});

it('refuses a setting that is not declared, so credentials cannot be stored here', function () {
    settings()->set('sms_auth_token', 'synthetic-secret');
})->throws(InvalidArgumentException::class, 'sms_auth_token');

it('refuses a brand colour that fails text contrast', function () {
    settings()->set('brand_colour', '#ffd400');
})->throws(InvalidArgumentException::class, 'contrast');

it('refuses an unknown country', function () {
    settings()->set('country', 'ZZ');
})->throws(InvalidArgumentException::class, 'country');

it('uses the default theme if a bad colour reaches the table another way', function () {
    DB::table('settings')->insert(['key' => 'brand_colour', 'value' => '"red;}"']);

    expect(settings()->theme()->brand)->toBe(SchoolSettings::DEFAULT_BRAND);
});

it('exposes only the allow-listed keys', function () {
    expect(array_keys(settings()->public()))
        ->toBe(['school_name', 'tagline', 'contact_phone', 'contact_email', 'whatsapp', 'address', 'office_hours', 'admissions_note', 'footer_text']);
});

it('never sends an unlisted setting to a public page', function (string $path) {
    Setting::query()->insert([
        ['key' => 'sms_auth_token', 'value' => '"SYNTHETIC-LEAK-CANARY"'],
        ['key' => 'country', 'value' => '"PK"'],
    ]);

    $this->get($path)
        ->assertOk()
        ->assertDontSee('SYNTHETIC-LEAK-CANARY')
        ->assertDontSee('sms_auth_token')
        ->assertInertia(fn ($page) => $page
            ->missing('school.sms_auth_token')
            ->missing('school.country'));
})->with(['/', '/about', '/contact', '/admission', '/login', '/forgot-password', '/reset-password/some-token']);

it('re-themes every page from one setting', function (string $path) {
    settings()->set('brand_colour', '#7a1f3d');

    $this->get($path)->assertSee('--brand:#7a1f3d', false);
})->with(['/', '/about', '/contact', '/admission', '/login', '/forgot-password', '/reset-password/some-token']);
