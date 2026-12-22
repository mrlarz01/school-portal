<?php

namespace App\Support;

use libphonenumber\NumberParseException;
use libphonenumber\PhoneNumberFormat;
use libphonenumber\PhoneNumberUtil;
use libphonenumber\ValidationResult;

final class PhoneNumber
{
    /**
     * One stored spelling (E.164) for every way a person may type a number.
     * Returns null when the text cannot be a phone number.
     */
    public static function normalise(string $input, string $country): ?string
    {
        $util = PhoneNumberUtil::getInstance();

        try {
            $number = $util->parse($input, $country);
        } catch (NumberParseException) {
            return null;
        }

        // A number without its area code is refused: it cannot be stored in full.
        return $util->isPossibleNumberWithReason($number) === ValidationResult::IS_POSSIBLE
            ? $util->format($number, PhoneNumberFormat::E164)
            : null;
    }

    public static function isKnownCountry(string $country): bool
    {
        return in_array($country, PhoneNumberUtil::getInstance()->getSupportedRegions(), true);
    }
}
