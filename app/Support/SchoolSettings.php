<?php

namespace App\Support;

use App\Models\Setting;
use InvalidArgumentException;

/**
 * The only way to read or write school settings.
 *
 * Every key is declared here. Undeclared keys cannot be stored, and only
 * PUBLIC_KEYS may reach a browser (ADR-006). Credentials never belong here:
 * they live in environment variables.
 */
final class SchoolSettings
{
    public const DEFAULT_BRAND = '#1f3a5f';

    private const DEFAULTS = [
        'school_name' => 'Example School',
        'tagline' => 'School portal',
        'contact_phone' => null,
        'contact_email' => null,
        'brand_colour' => self::DEFAULT_BRAND,
        'country' => 'NG',
    ];

    private const PUBLIC_KEYS = ['school_name', 'tagline', 'contact_phone', 'contact_email'];

    /** @var array<string, mixed>|null */
    private ?array $stored = null;

    public function get(string $key): ?string
    {
        $this->assertDeclared($key);
        $value = $this->stored()[$key] ?? self::DEFAULTS[$key];

        return is_string($value) ? $value : null;
    }

    public function set(string $key, ?string $value): void
    {
        $this->assertDeclared($key);

        if ($key === 'brand_colour') {
            Theme::fromHex((string) $value);
        }

        if ($key === 'country' && ! PhoneNumber::isKnownCountry((string) $value)) {
            throw new InvalidArgumentException('The country must be a two-letter country code, such as NG.');
        }

        Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        $this->stored = null;
    }

    /** @return array<string, string|null> */
    public function public(): array
    {
        $public = [];

        foreach (self::PUBLIC_KEYS as $key) {
            $public[$key] = $this->get($key);
        }

        return $public;
    }

    public function country(): string
    {
        return $this->get('country') ?? self::DEFAULTS['country'];
    }

    /** A bad stored colour must not take every page down, so it falls back. */
    public function theme(): Theme
    {
        try {
            return Theme::fromHex((string) $this->get('brand_colour'));
        } catch (InvalidArgumentException) {
            return Theme::fromHex(self::DEFAULT_BRAND);
        }
    }

    /** @return array<string, mixed> */
    private function stored(): array
    {
        return $this->stored ??= Setting::query()
            ->whereIn('key', array_keys(self::DEFAULTS))
            ->pluck('value', 'key')
            ->all();
    }

    private function assertDeclared(string $key): void
    {
        if (! array_key_exists($key, self::DEFAULTS)) {
            throw new InvalidArgumentException("Unknown school setting: {$key}.");
        }
    }
}
