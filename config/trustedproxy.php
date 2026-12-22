<?php

return [
    // Set to "*" only where a proxy that overwrites X-Forwarded-For is the only way in.
    // Anywhere else a visitor could invent an address and avoid the sign-in limits.
    'proxies' => env('TRUSTED_PROXIES') ?: null,
];
