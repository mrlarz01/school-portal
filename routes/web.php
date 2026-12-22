<?php

use App\Http\Controllers\AdmissionController;
use App\Http\Controllers\PublicPageController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Sign-in, sign-out and password recovery routes come from Laravel Fortify.

Route::controller(PublicPageController::class)->group(function () {
    Route::get('/', 'home');
    Route::get('/about', 'about');
    Route::get('/contact', 'contact');
    Route::get('/robots.txt', 'robots');
    Route::get('/sitemap.xml', 'sitemap');
});

Route::inertia('/privacy-policy', 'privacy');
Route::inertia('/terms-and-conditions', 'terms');

Route::controller(AdmissionController::class)->group(function () {
    Route::get('/admission', 'create');
    Route::post('/admission', 'store')->middleware('throttle:admission');
    Route::get('/admission/received', 'received');
});

// Every portal address needs a signed-in user, including ones not built yet.
Route::middleware('auth')->group(function () {
    Route::get('/app/{path?}', fn () => Inertia::render('portal-unavailable'))->where('path', '.*');
});

// Component preview for design review. Never available in production.
Route::get('/_components', function () {
    abort_if(app()->isProduction(), 404);

    return Inertia::render('components');
});
