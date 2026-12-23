<?php

/*
 * The first staff account, made at start-up while nobody can manage staff. If
 * the email has an account already, that account gets full access instead. It is
 * for hosts without a command line. Remove both once it works.
 */
return [
    'first_email' => env('FIRST_STAFF_EMAIL'),
    'first_password' => env('FIRST_STAFF_PASSWORD'),
];
