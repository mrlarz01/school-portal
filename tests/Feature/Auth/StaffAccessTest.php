<?php

use App\Enums\Permission;
use App\Models\AdmissionApplication;
use App\Models\Branch;
use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

it('gives a new account no access', function () {
    $user = User::factory()->create()->fresh();

    expect($user->permissions)->toBe([])->and($user->branches()->count())->toBe(0);
});

it('never takes permissions from a filled form', function () {
    $user = new User;

    expect(fn () => $user->fill(['permissions' => ['admissions.view']]))->toThrow(Exception::class);
});

it('sets exactly the access it is given', function () {
    $user = User::factory()->create(['email' => 'ada@example.com']);
    Branch::factory()->create(['name' => 'North']);
    $south = Branch::factory()->create(['name' => 'South']);

    $this->artisan('user:access', ['email' => 'Ada@Example.com', '--permission' => ['admissions.view'], '--branch' => ['North', 'South']])->assertSuccessful();
    expect($user->fresh()->permissions)->toBe(['admissions.view'])->and($user->branches()->count())->toBe(2);

    $this->artisan('user:access', ['email' => 'ada@example.com', '--permission' => ['admissions.view'], '--branch' => ['South']])->assertSuccessful();
    expect($user->branches()->pluck('branches.id')->all())->toBe([$south->id]);

    $this->artisan('user:access', ['email' => 'ada@example.com'])->expectsOutput('All access removed.')->assertSuccessful();
    expect($user->fresh()->permissions)->toBe([])->and($user->branches()->count())->toBe(0);
});

it('changes nothing when a name is wrong', function (array $options) {
    $branch = Branch::factory()->create(['name' => 'North']);
    $user = User::factory()->admissionsStaff($branch)->create(['email' => 'ada@example.com']);

    $this->artisan('user:access', ['email' => 'ada@example.com', ...$options])->assertFailed();

    expect($user->fresh()->permissions)->toHaveCount(2)->and($user->branches()->count())->toBe(1);
})->with([
    'permission' => [['--permission' => ['admissions.everything'], '--branch' => ['North']]],
    'branch' => [['--permission' => ['admissions.view'], '--branch' => ['Nowhere']]],
    'account' => [['email' => 'nobody@example.com']],
]);

it('makes the first staff account at start-up, once', function () {
    config(['staff.first_email' => 'Office@Example.com', 'staff.first_password' => 'a-long-example']);

    $this->artisan('app:release --example-content')->assertSuccessful();
    $user = User::sole();
    expect($user->email)->toBe('office@example.com')
        ->and(Hash::check('a-long-example', $user->password))->toBeTrue()
        ->and($user->permissions)->toBe(array_column(Permission::cases(), 'value'))
        ->and($user->branches()->count())->toBe(2);

    // A later start leaves the account, and a password changed since, alone.
    config(['staff.first_password' => 'another-long-example']);
    $this->artisan('app:release --example-content')->assertSuccessful();
    expect(Hash::check('a-long-example', User::sole()->password))->toBeTrue();
});

it('adds no staff account when someone can manage staff, or when nothing is set', function () {
    $this->artisan('app:release')->assertSuccessful();
    expect(User::count())->toBe(0);

    User::factory()->manager(Branch::factory()->create())->create();
    config(['staff.first_email' => 'office@example.com', 'staff.first_password' => 'a-long-example']);
    $this->artisan('app:release')->assertSuccessful();
    expect(User::count())->toBe(1);
});

it('gives an existing account full access while nobody can manage staff, and keeps its password', function () {
    $branch = Branch::factory()->create();
    $user = User::factory()->admissionsStaff($branch)->create(['email' => 'office@example.com', 'password' => 'their-own-password']);
    config(['staff.first_email' => 'Office@example.com', 'staff.first_password' => 'a-long-example']);

    $this->artisan('app:release')->assertSuccessful();

    expect(User::count())->toBe(1)
        ->and($user->fresh()->permissions)->toBe(array_column(Permission::cases(), 'value'))
        ->and(Hash::check('their-own-password', $user->fresh()->password))->toBeTrue();
});

it('still starts, and names no secret, when the first staff account is set up wrongly', function (?string $email, ?string $password) {
    config(['staff.first_email' => $email, 'staff.first_password' => $password]);

    Artisan::call('app:release');

    expect(User::count())->toBe(0)
        ->and(Artisan::output())->toContain('was not made')->not->toContain('short-pw');
})->with([['office@example.com', 'short-pw'], ['not an email', 'a-long-example'], [null, 'a-long-example'], ['office@example.com', null]]);

it('adds the example applications once, and keeps decisions made on them', function () {
    $this->artisan('app:release --example-content')->assertSuccessful();
    expect(AdmissionApplication::count())->toBe(6);

    AdmissionApplication::query()->update(['status' => 'accepted']);
    $this->artisan('app:release --example-content')->assertSuccessful();

    expect(AdmissionApplication::query()->where('status', 'accepted')->count())->toBe(6)
        ->and(AdmissionApplication::count())->toBe(6);
});
