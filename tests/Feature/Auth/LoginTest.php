<?php

use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(function () {
    $this->user = User::factory()->create([
        'email' => 'ada@example.com',
        'phone' => '0803 123 4567',
        'password' => 'correct-horse-battery',
    ]);
});

it('shows the login page', function () {
    $this->get('/login')->assertOk()->assertInertia(fn ($page) => $page->component('auth/login'));
});

it('signs in with email or phone', function (string $login) {
    $this->post('/login', ['login' => $login, 'password' => 'correct-horse-battery'])
        ->assertRedirect('/app');

    $this->assertAuthenticatedAs($this->user);
})->with(['ada@example.com', 'ADA@Example.com', ' ada@example.com ', '08031234567', '+234 803 123 4567']);

it('gives the same answer for an unknown account and a wrong password', function () {
    $wrongPassword = $this->post('/login', ['login' => 'ada@example.com', 'password' => 'nope']);
    $unknownEmail = $this->post('/login', ['login' => 'nobody@example.com', 'password' => 'nope']);
    $unknownPhone = $this->post('/login', ['login' => '08039999999', 'password' => 'nope']);

    $message = __('auth.failed');
    $wrongPassword->assertRedirect()->assertSessionHasErrors(['login' => $message]);
    $unknownEmail->assertRedirect()->assertSessionHasErrors(['login' => $message]);
    $unknownPhone->assertRedirect()->assertSessionHasErrors(['login' => $message]);
    $this->assertGuest();
});

it('asks for both fields', function () {
    $this->post('/login', [])->assertSessionHasErrors([
        'login' => 'Enter your email or phone number.',
        'password' => 'Enter your password.',
    ]);
});

it('rejects a login or password that is not text', function () {
    $this->post('/login', ['login' => ['a'], 'password' => ['b']])
        ->assertSessionHasErrors(['login', 'password']);
});

it('blocks repeated failures, then stays blocked even with the right password', function () {
    foreach (range(1, 5) as $_) {
        $this->post('/login', ['login' => 'ada@example.com', 'password' => 'nope']);
    }

    $this->post('/login', ['login' => 'ada@example.com', 'password' => 'correct-horse-battery'])
        ->assertStatus(429);
    $this->assertGuest();
});

it('counts every spelling of one phone number against the same limit', function () {
    foreach (['08031234567', '0803 123 4567', '+2348031234567', '+234 803 1234567', '0803-123-4567'] as $login) {
        $this->post('/login', ['login' => $login, 'password' => 'nope'])->assertStatus(302);
    }

    $this->post('/login', ['login' => '0803 1234 567', 'password' => 'nope'])->assertStatus(429);
});

it('limits one address that tries many accounts', function () {
    foreach (range(1, 20) as $i) {
        $this->post('/login', ['login' => "user{$i}@example.com", 'password' => 'nope'])->assertStatus(302);
    }

    $this->post('/login', ['login' => 'user21@example.com', 'password' => 'nope'])->assertStatus(429);
});

it('lets a whole class sign in from one school address', function () {
    foreach (User::factory()->count(30)->create(['password' => 'correct-horse-battery']) as $user) {
        $this->post('/login', ['login' => $user->email, 'password' => 'correct-horse-battery'])->assertRedirect('/app');
        $this->post('/logout');
    }
});

it('caps every sign-in from one address, successful or not', function () {
    foreach (range(1, 120) as $i) {
        RateLimiter::hit(md5('login'.'login-all|127.0.0.1'));
    }

    $this->post('/login', ['login' => 'ada@example.com', 'password' => 'correct-horse-battery'])->assertStatus(429);
});

it('changes the session id when signing in', function () {
    $this->get('/login');
    $before = session()->getId();

    $this->post('/login', ['login' => 'ada@example.com', 'password' => 'correct-horse-battery']);

    expect(session()->getId())->not->toBe($before);
});

it('ends the session when signing out', function () {
    $this->actingAs($this->user)->withSession(['marker' => 'x'])->post('/logout')->assertRedirect('/login');

    $this->assertGuest();
    expect(session()->has('marker'))->toBeFalse();
    $this->get('/app')->assertRedirect('/login');
});

it('does not sign out on a GET request', function () {
    $this->actingAs($this->user)->get('/logout')->assertStatus(405);
    $this->assertAuthenticated();
});

it('never writes the password to the log', function () {
    Log::spy();
    $this->post('/login', ['login' => 'ada@example.com', 'password' => 'nope']);
    Log::shouldNotHaveReceived('error');
    Log::shouldNotHaveReceived('info');
});

it('offers no public sign-up route', function () {
    $this->post('/register', ['name' => 'A', 'email' => 'a@example.com', 'password' => 'long-enough-pass'])
        ->assertNotFound();
    expect(User::count())->toBe(1);
});
