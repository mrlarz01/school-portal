<?php

/*
 * The first staff account, made at start-up while the site has no accounts at
 * all. It is for hosts without a command line. Remove both once it works.
 */
return [
    'first_email' => env('FIRST_STAFF_EMAIL'),
    'first_password' => env('FIRST_STAFF_PASSWORD'),
];
