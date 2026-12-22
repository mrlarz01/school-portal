<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Sign-in, sign-out and password recovery routes come from Laravel Fortify.

// Stands in until the landing page is built (M1-06).
Route::redirect('/', '/login');

// Every portal address needs a signed-in user, including ones not built yet.
Route::middleware('auth')->group(function () {
    Route::get('/app/{path?}', fn () => Inertia::render('portal-unavailable'))->where('path', '.*');
});

// Component preview for design review. Never available in production.
Route::get('/_components', function () {
    abort_if(app()->isProduction(), 404);

    return Inertia::render('components');
});
