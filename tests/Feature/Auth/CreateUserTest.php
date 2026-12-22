<?php

use App\Models\User;

it('creates an account and prints a link that opens the reset page', function () {
    $this->artisan('user:create', ['name' => 'Ada Example', 'email' => 'Ada@Example.com'])
        ->expectsOutputToContain('/reset-password/')
        ->assertSuccessful();

    expect(User::firstOrFail()->email)->toBe('ada@example.com');
});

it('refuses a bad or repeated email', function (string $email) {
    User::factory()->create(['email' => 'ada@example.com']);

    $this->artisan('user:create', ['name' => 'Ada Example', 'email' => $email])->assertFailed();

    expect(User::count())->toBe(1);
})->with(['not-an-email', 'ada@example.com', 'ADA@example.com']);
