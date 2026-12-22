<?php

use App\Support\Theme;

it('accepts a brand colour that is readable under white text', function () {
    expect(Theme::fromHex('#1f3a5f')->brand)->toBe('#1f3a5f');
});

it('normalises case', function () {
    expect(Theme::fromHex('#1F3A5F')->brand)->toBe('#1f3a5f');
});

it('rejects a brand colour that fails text contrast', function (string $hex) {
    Theme::fromHex($hex);
})->with(['yellow' => '#ffd400', 'pale grey' => '#cccccc', 'white' => '#ffffff'])
    ->throws(InvalidArgumentException::class, 'contrast');

it('rejects anything that is not a six-digit hex colour', function (string $value) {
    Theme::fromHex($value);
})->with(['red', '#fff', '1f3a5f', '#1f3a5f;}body{display:none', "#1f3a5f\n", ''])
    ->throws(InvalidArgumentException::class, 'hex');

it('measures contrast by the WCAG formula', function () {
    expect(Theme::contrast('#000000', '#ffffff'))->toEqualWithDelta(21.0, 0.01)
        ->and(Theme::contrast('#767676', '#ffffff'))->toEqualWithDelta(4.54, 0.01);
});

it('derives shades that stay readable for every accepted colour', function (string $hex) {
    $theme = Theme::fromHex($hex);

    expect(Theme::contrast($theme->dark, '#ffffff'))->toBeGreaterThanOrEqual(4.5)
        ->and(Theme::contrast($theme->light, '#ffffff'))->toBeGreaterThanOrEqual(6.0)
        ->and(Theme::contrast($theme->dark, $theme->tint))->toBeGreaterThanOrEqual(4.5);
})->with(['#1f3a5f', '#767676', '#00420d', '#c2185b', '#000000', '#0000ff']);

it('writes the shades as css variables', function () {
    expect(Theme::fromHex('#1f3a5f')->toCss())
        ->toMatch('/^:root\{--brand:#1f3a5f;--brand-dark:#\w{6};--brand-light:#\w{6};--brand-tint:#\w{6}\}$/D');
});
