<?php

namespace App\Support;

/** What a national identity number looks like in the school's country. */
final readonly class IdentityFormat
{
    private function __construct(
        public string $label,
        public string $hint,
        public string $birthRecordLabel,
        /** Applies once spaces and hyphens are removed. Also valid in JavaScript. */
        public string $pattern,
    ) {}

    public static function for(string $country): self
    {
        return match ($country) {
            'NG' => new self('National Identification Number (NIN)', '11 digits.', 'Birth certificate number', '^[0-9]{11}$'),
            'PK' => new self('CNIC', '13 digits, such as 12345-1234567-1.', 'Form-B number', '^[0-9]{13}$'),
            default => new self('National identity number', '5 to 20 letters or digits.', 'Birth certificate number', '^[A-Z0-9]{5,20}$'),
        };
    }

    /** One stored spelling, or null when the text does not fit the format. */
    public function normalise(string $input): ?string
    {
        $value = strtoupper((string) preg_replace('/[\s-]+/', '', $input));

        return preg_match("/{$this->pattern}/D", $value) === 1 ? $value : null;
    }
}
