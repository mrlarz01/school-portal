<?php

use App\Support\PhoneNumber;

it('reads local and international spellings as the same number', function (string $input) {
    expect(PhoneNumber::normalise($input, 'NG'))->toBe('+2348031234567');
})->with(['08031234567', '0803 123 4567', '+234 803 123 4567', '+234-803-123-4567']);

it('follows the school country', function () {
    expect(PhoneNumber::normalise('0301 2345678', 'PK'))->toBe('+923012345678');
});

it('returns null for something that is not a possible phone number', function (string $input) {
    expect(PhoneNumber::normalise($input, 'NG'))->toBeNull();
})->with(['12', '0000000', '', 'ada@example.com', 'hello', '0803123456789012345']);
