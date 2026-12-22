<?php

use App\Models\User;
use App\Notifications\ResetPassword;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;

const SENT = 'If an account uses that email, a reset link is on its way.';
const INVALID = 'This reset link is invalid or has expired. Request a new one.';

beforeEach(function () {
    Notification::fake();
    $this->user = User::factory()->create(['email' => 'ada@example.com', 'password' => 'old-password-123']);
});

it('sends a link to a known account', function () {
    $this->post('/forgot-password', ['email' => 'Ada@Example.com'])
        ->assertRedirect()->assertSessionHas('status', SENT)->assertSessionHasNoErrors();

    Notification::assertSentTo($this->user, ResetPassword::class);
});

it('gives the same answer for an unknown account', function () {
    $this->post('/forgot-password', ['email' => 'nobody@example.com'])
        ->assertRedirect()->assertSessionHas('status', SENT)->assertSessionHasNoErrors();

    Notification::assertNothingSent();
});

it('gives the same answer when a second link is asked for too soon', function () {
    $this->post('/forgot-password', ['email' => 'ada@example.com']);
    $this->post('/forgot-password', ['email' => 'ada@example.com'])
        ->assertRedirect()->assertSessionHas('status', SENT)->assertSessionHasNoErrors();

    Notification::assertSentToTimes($this->user, ResetPassword::class, 1);
});

it('asks for a valid email', function (string $email) {
    $this->post('/forgot-password', ['email' => $email])->assertSessionHasErrors('email');
})->with(['', 'not-an-email']);

it('limits how often recovery can be used from one address', function () {
    foreach (range(1, 6) as $i) {
        $this->post('/forgot-password', ['email' => "user{$i}@example.com"])->assertStatus(302);
    }

    $this->post('/forgot-password', ['email' => 'user7@example.com'])->assertStatus(429);
    $this->get('/forgot-password')->assertOk();
});

it('sends the email from an encrypted queue job, so timing does not reveal an account', function () {
    expect(new ResetPassword('token'))
        ->toBeInstanceOf(ShouldQueue::class)
        ->toBeInstanceOf(ShouldBeEncrypted::class);
});

it('lets a whole class set passwords from one school address', function () {
    foreach (User::factory()->count(30)->create() as $user) {
        $this->post('/reset-password', [
            'token' => Password::createToken($user),
            'email' => $user->email,
            'password' => 'new-password-456',
            'password_confirmation' => 'new-password-456',
        ])->assertRedirect('/login');
    }
});

it('limits attempts at guessing reset links', function () {
    $attempt = ['token' => 'guess', 'email' => 'ada@example.com', 'password' => 'new-password-456', 'password_confirmation' => 'new-password-456'];

    foreach (range(1, 60) as $i) {
        $this->post('/reset-password', $attempt)->assertStatus(302);
    }

    $this->post('/reset-password', $attempt)->assertStatus(429);
});

it('sets a new password with a valid link', function () {
    $token = Password::createToken($this->user);

    $this->post('/reset-password', [
        'token' => $token,
        'email' => 'ada@example.com',
        'password' => 'new-password-456',
        'password_confirmation' => 'new-password-456',
    ])->assertRedirect('/login')->assertSessionHas('status');

    expect(Hash::check('new-password-456', $this->user->fresh()->password))->toBeTrue();
});

it('accepts a link only once', function () {
    $body = [
        'token' => Password::createToken($this->user),
        'email' => 'ada@example.com',
        'password' => 'new-password-456',
        'password_confirmation' => 'new-password-456',
    ];

    $this->post('/reset-password', $body)->assertSessionHasNoErrors();
    $this->post('/reset-password', $body)->assertSessionHasErrors(['email' => INVALID]);
});

it('gives the same answer for a bad link and an unknown account', function (string $email) {
    $this->post('/reset-password', [
        'token' => 'wrong',
        'email' => $email,
        'password' => 'new-password-456',
        'password_confirmation' => 'new-password-456',
    ])->assertSessionHasErrors(['email' => INVALID]);

    expect(Hash::check('old-password-123', $this->user->fresh()->password))->toBeTrue();
})->with(['ada@example.com', 'nobody@example.com']);

it('refuses an expired link', function () {
    $token = Password::createToken($this->user);
    $this->travel(61)->minutes();

    $this->post('/reset-password', [
        'token' => $token,
        'email' => 'ada@example.com',
        'password' => 'new-password-456',
        'password_confirmation' => 'new-password-456',
    ])->assertSessionHasErrors(['email' => INVALID]);
});

it('refuses a short or mismatched password', function (string $password, string $confirmation) {
    $this->post('/reset-password', [
        'token' => Password::createToken($this->user),
        'email' => 'ada@example.com',
        'password' => $password,
        'password_confirmation' => $confirmation,
    ])->assertSessionHasErrors('password');
})->with([['short', 'short'], ['new-password-456', 'different-789']]);

it('signs out other sessions after a password change', function () {
    // A real sign-in, so the session holds what a browser's session would.
    $this->post('/login', ['login' => 'ada@example.com', 'password' => 'old-password-123']);
    $this->get('/app')->assertOk();

    auth()->forgetGuards();
    $this->get('/app')->assertOk();

    $this->user->forceFill(['password' => 'changed-elsewhere-1'])->save();
    auth()->forgetGuards();
    $this->get('/app')->assertRedirect('/login');
});
