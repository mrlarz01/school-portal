<?php

use App\Models\User;

it('sends signed-out visitors to login', function (string $path) {
    $this->get($path)->assertRedirect('/login');
})->with(['/app', '/app/students', '/app/finance/anything/deep']);

it('sends the start page to login, and signed-in users on to the portal', function () {
    $this->get('/')->assertRedirect('/login');
    $this->actingAs(User::factory()->create())->get('/login')->assertRedirect('/app');
});

it('tells a signed-in user the portal is not available yet', function () {
    $this->actingAs(User::factory()->create())->get('/app')
        ->assertOk()->assertInertia(fn ($page) => $page->component('portal-unavailable'));
});

it('shares only the name of the signed-in user', function () {
    $user = User::factory()->create(['name' => 'Ada Example']);

    $this->actingAs($user)->get('/app')->assertInertia(fn ($page) => $page->where('user', ['name' => 'Ada Example']));
});

it('returns a real 404 for unknown paths', function () {
    $this->get('/no-such-page')->assertNotFound()->assertInertia(fn ($page) => $page->component('error'));
});

it('sends security headers', function () {
    $this->get('/login')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'DENY')
        ->assertHeader('Referrer-Policy', 'same-origin');
});

it('keeps the component preview out of production', function () {
    $this->get('/_components')->assertOk();

    app()->detectEnvironment(fn () => 'production');
    $this->get('/_components')->assertNotFound();
});
