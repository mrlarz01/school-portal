<?php

namespace App\Support;

use InvalidArgumentException;

/**
 * The colours a school's brand colour expands into.
 *
 * White text sits on the brand colour, so a colour that fails WCAG AA
 * contrast against white is refused rather than silently adjusted.
 */
final readonly class Theme
{
    private const MIN_CONTRAST = 4.5;

    /** The light shade also carries see-through panels, which cost some contrast. */
    private const MIN_CONTRAST_LIGHT = 6.0;

    private function __construct(
        public string $brand,
        public string $dark,
        public string $light,
        public string $tint,
    ) {}

    public static function fromHex(string $hex): self
    {
        if (preg_match('/\A#[0-9a-f]{6}\z/i', $hex) !== 1) {
            throw new InvalidArgumentException('The brand colour must be a six-digit hex colour, such as #1f3a5f.');
        }

        $brand = strtolower($hex);

        if (self::contrast($brand, '#ffffff') < self::MIN_CONTRAST) {
            throw new InvalidArgumentException('The brand colour needs more contrast: white text must be readable on it.');
        }

        $dark = self::mix($brand, '#000000', 0.3);

        return new self($brand, $dark, self::light($brand, $dark), self::mix($brand, '#ffffff', 0.9));
    }

    /** The glow in dark areas: as light as white text on it allows. */
    private static function light(string $brand, string $dark): string
    {
        foreach ([0.18, 0.12, 0.06, 0.0] as $amount) {
            $light = self::mix($brand, '#ffffff', $amount);

            if (self::contrast($light, '#ffffff') >= self::MIN_CONTRAST_LIGHT) {
                return $light;
            }
        }

        return $dark;
    }

    /** WCAG 2 contrast ratio between two six-digit hex colours. */
    public static function contrast(string $a, string $b): float
    {
        $lighter = max(self::luminance($a), self::luminance($b));
        $darker = min(self::luminance($a), self::luminance($b));

        return ($lighter + 0.05) / ($darker + 0.05);
    }

    public function toCss(): string
    {
        return ":root{--brand:{$this->brand};--brand-dark:{$this->dark};--brand-light:{$this->light};--brand-tint:{$this->tint}}";
    }

    private static function luminance(string $hex): float
    {
        [$r, $g, $b] = array_map(function (int $channel): float {
            $value = $channel / 255;

            return $value <= 0.04045 ? $value / 12.92 : (($value + 0.055) / 1.055) ** 2.4;
        }, self::channels($hex));

        return 0.2126 * $r + 0.7152 * $g + 0.0722 * $b;
    }

    private static function mix(string $hex, string $with, float $amount): string
    {
        $from = self::channels($hex);
        $to = self::channels($with);

        return vsprintf('#%02x%02x%02x', array_map(
            fn (int $a, int $b): int => (int) round($a + ($b - $a) * $amount),
            $from,
            $to,
        ));
    }

    /** @return array{int, int, int} */
    private static function channels(string $hex): array
    {
        return [
            (int) hexdec(substr($hex, 1, 2)),
            (int) hexdec(substr($hex, 3, 2)),
            (int) hexdec(substr($hex, 5, 2)),
        ];
    }
}
