<?php

use App\Enums\Permission;
use App\Http\Controllers\AdmissionController;
use App\Http\Controllers\Portal\AdmissionsController;
use App\Http\Controllers\Portal\StaffController;
use App\Http\Controllers\Portal\StudentsController;
use App\Http\Controllers\PublicPageController;
use App\Http\Middleware\KeepOutOfCaches;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Middleware\EncryptHistory;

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
Route::middleware(['auth', KeepOutOfCaches::class, EncryptHistory::class])->group(function () {
    Route::get('/app', fn (Request $request) => match (true) {
        $request->user()?->can(Permission::ViewAdmissions->value) => redirect('/app/admissions'),
        $request->user()?->can(Permission::ViewStudents->value) => redirect('/app/students'),
        $request->user()?->can(Permission::ManageStaff->value) => redirect('/app/staff'),
        default => Inertia::render('portal-unavailable'),
    });

    Route::controller(AdmissionsController::class)->middleware('can:admissions.view')->group(function () {
        Route::get('/app/admissions', 'index');
        Route::get('/app/admissions/{reference}', 'show');
        Route::post('/app/admissions/{reference}/decision', 'decide')->middleware('can:admissions.decide');
    });

    Route::controller(StudentsController::class)->middleware('can:students.view')->group(function () {
        Route::get('/app/students', 'index');
        Route::get('/app/students/{number}', 'show');
        Route::post('/app/admissions/{reference}/student', 'store')->middleware(['can:admissions.view', 'can:students.edit']);
    });

    Route::controller(StaffController::class)->middleware('can:staff.manage')->group(function () {
        Route::get('/app/staff', 'index');
        Route::post('/app/staff', 'store');
        Route::get('/app/staff/new', 'create');

        // As many digits as the database can hold.
        Route::where(['person' => '[0-9]{1,18}'])->group(function () {
            Route::get('/app/staff/{person}', 'show');
            Route::put('/app/staff/{person}/access', 'update');
            Route::post('/app/staff/{person}/link', 'link');
        });
    });

    Route::get('/app/{path}', fn () => Inertia::render('portal-unavailable'))->where('path', '.*');
});

// Component preview for design review. Never available in production.
Route::get('/_components', function () {
    abort_if(app()->isProduction(), 404);

    return Inertia::render('components');
});
