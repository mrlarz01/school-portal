<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Carbon;
use InvalidArgumentException;

/**
 * The only way to read or write school settings and public-page content.
 *
 * Every key is declared here. Undeclared keys cannot be stored, and only
 * PUBLIC_KEYS reach every page (ADR-006). Credentials never belong here:
 * they live in environment variables.
 */
final class SchoolSettings
{
    public const DEFAULT_BRAND = '#00420d';

    private const DEFAULTS = [
        'school_name' => 'Example School',
        'tagline' => 'School portal',
        'contact_phone' => null,
        'contact_email' => null,
        'whatsapp' => null,
        'address' => null,
        'office_hours' => null,
        'admissions_note' => null,
        'footer_text' => null,
        'hero_title' => 'A clear start for every child.',
        'hero_text' => null,
        'hero_image' => null,
        'about_image' => null,
        'about_story' => null,
        'story_image' => null,
        'years_open' => null,
        'achievement' => null,
        'contact_image' => null,
        'questions_image' => null,
        'brand_colour' => self::DEFAULT_BRAND,
        'country' => 'NG',
    ];

    /** Shown in the header or footer, so sent with every page. */
    private const PUBLIC_KEYS = [
        'school_name', 'tagline', 'contact_phone', 'contact_email',
        'whatsapp', 'address', 'office_hours', 'admissions_note', 'footer_text',
    ];

    /** Lists of content, and whether each field of an entry is required. */
    private const LISTS = [
        'statistics' => ['value' => true, 'label' => true],
        'facilities' => ['name' => true, 'description' => true],
        'highlights' => ['text' => true],
        'strengths' => ['name' => true, 'description' => true],
        'testimonials' => ['quote' => true, 'name' => true, 'relation' => true, 'rating' => false],
        'news' => ['title' => true, 'date' => true, 'summary' => true, 'body' => false, 'image' => false],
        'faqs' => ['question' => true, 'answer' => true],
        'gallery' => ['image' => true, 'caption' => true],
    ];

    /** @var array<string, mixed>|null */
    private ?array $stored = null;

    public function get(string $key): ?string
    {
        $this->assertDeclared($key, self::DEFAULTS);
        $value = $this->stored()[$key] ?? self::DEFAULTS[$key];

        return is_string($value) ? $value : null;
    }

    /** Whether anything was ever saved under this key, even an empty value. */
    public function has(string $key): bool
    {
        $this->assertDeclared($key, self::DEFAULTS + self::LISTS);

        return array_key_exists($key, $this->stored());
    }

    public function set(string $key, ?string $value): void
    {
        $this->assertDeclared($key, self::DEFAULTS);

        if ($key === 'brand_colour') {
            Theme::fromHex((string) $value);
        }

        if ($key === 'country' && ! PhoneNumber::isKnownCountry((string) $value)) {
            throw new InvalidArgumentException('The country must be a two-letter country code, such as NG.');
        }

        if (str_ends_with($key, '_image') && $value !== null) {
            $this->assertLocalImage($value);
        }

        if ($key === 'years_open' && $value !== null && preg_match('/\A[1-9]\d{0,2}\z/', $value) !== 1) {
            throw new InvalidArgumentException('Years open must be a whole number, such as 12.');
        }

        if ($key === 'whatsapp' && $value !== null) {
            $value = PhoneNumber::normalise($value, $this->country())
                ?? throw new InvalidArgumentException('The WhatsApp number is not a complete phone number.');
        }

        $this->store($key, $value);
    }

    /**
     * Entries hold declared text fields only. Anything else found in the
     * table is dropped, so it can neither leak nor break a page.
     *
     * @return list<array<string, string>>
     */
    public function list(string $key): array
    {
        $this->assertDeclared($key, self::LISTS);
        $rows = $this->stored()[$key] ?? [];
        $entries = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $entry = is_array($row) ? array_filter(array_intersect_key($row, self::LISTS[$key]), is_string(...)) : [];

            if ($this->missingFields($key, $entry) === []) {
                $entries[] = $entry;
            }
        }

        return $entries;
    }

    /** @param list<array<string, string>> $rows */
    public function setList(string $key, array $rows): void
    {
        $this->assertDeclared($key, self::LISTS);

        foreach ($rows as $row) {
            $problems = [...$this->missingFields($key, $row), ...array_keys(array_diff_key($row, self::LISTS[$key]))];

            if ($problems !== []) {
                throw new InvalidArgumentException("Missing or unknown fields in {$key}: ".implode(', ', $problems).'.');
            }

            if (isset($row['image'])) {
                $this->assertLocalImage($row['image']);
            }

            if (isset($row['rating']) && preg_match('/\A[1-5]\z/', $row['rating']) !== 1) {
                throw new InvalidArgumentException('A rating must be a whole number from 1 to 5.');
            }

            if (isset($row['date']) && ! Carbon::hasFormat($row['date'], 'Y-m-d')) {
                throw new InvalidArgumentException('A date must look like 2027-01-31.');
            }
        }

        $this->store($key, $rows);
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

    /** Images come from this site only, so visitors are not sent to others. */
    private function assertLocalImage(string $path): void
    {
        if (preg_match('#^/(?!/)[\w\-./]+$#D', $path) !== 1) {
            throw new InvalidArgumentException('An image must be a path on this site, such as /images/hall.jpg.');
        }
    }

    /**
     * @param  array<string, string>  $entry
     * @return list<string>
     */
    private function missingFields(string $key, array $entry): array
    {
        return array_keys(array_diff_key(array_filter(self::LISTS[$key]), $entry));
    }

    private function store(string $key, mixed $value): void
    {
        Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        $this->stored = null;
    }

    /** @return array<string, mixed> */
    private function stored(): array
    {
        return $this->stored ??= Setting::query()
            ->whereIn('key', [...array_keys(self::DEFAULTS), ...array_keys(self::LISTS)])
            ->pluck('value', 'key')
            ->all();
    }

    /** @param array<string, mixed> $declared */
    private function assertDeclared(string $key, array $declared): void
    {
        if (! array_key_exists($key, $declared)) {
            throw new InvalidArgumentException("Unknown school setting: {$key}.");
        }
    }
}
