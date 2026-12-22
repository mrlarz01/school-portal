<?php

// Laravel supplies the rest; these replace its wording where it matters.
return [
    'custom' => [
        'login' => ['required' => 'Enter your email or phone number.'],
        'email' => [
            'required' => 'Enter your email.',
            'email' => 'Enter a valid email, such as name@example.com.',
        ],
        'password' => [
            'required' => 'Enter your password.',
            'confirmed' => 'The two passwords do not match.',
        ],
    ],
];
