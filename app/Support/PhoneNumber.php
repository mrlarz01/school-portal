<?php

namespace App\Support;

use libphonenumber\NumberParseException;
use libphonenumber\PhoneNumberFormat;
use libphonenumber\PhoneNumberUtil;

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

        return $util->isPossibleNumber($number)
            ? $util->format($number, PhoneNumberFormat::E164)
            : null;
    }

    public static function isKnownCountry(string $country): bool
    {
        return in_array($country, PhoneNumberUtil::getInstance()->getSupportedRegions(), true);
    }
}
