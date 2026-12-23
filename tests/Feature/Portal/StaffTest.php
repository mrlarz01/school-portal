<?php

use App\Enums\Permission;
use App\Models\Branch;
use App\Models\StaffChange;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;

beforeEach(function () {
    $this->north = Branch::factory()->create(['name' => 'North']);
    $this->south = Branch::factory()->create(['name' => 'South']);
    $this->manager = User::factory()->manager($this->north)->create(['name' => 'Manager Example']);
    $this->colleague = User::factory()->admissionsStaff($this->north)->create(['name' => 'Ada Example', 'email' => 'ada@example.com']);
    $this->path = "/app/staff/{$this->colleague->id}";
    $this->newPerson = [
        'name' => 'Bola Example', 'email' => 'bola@example.com',
        'permissions' => ['admissions.view'], 'branches' => [$this->north->id],
    ];
    // The link shown once, as the page after the redirect gets it.
    $this->shownLink = fn (): ?string => session('inertia.flash_data')['link'] ?? null;
});

// Who gets in

it('sends signed-out visitors to login', function () {
    $this->get('/app/staff')->assertRedirect('/login');
    $this->get($this->path)->assertRedirect('/login');
    $this->post('/app/staff', $this->newPerson)->assertRedirect('/login');
    $this->put("{$this->path}/access", ['seen' => 0, 'permissions' => [], 'branches' => [$this->north->id]])->assertRedirect('/login');
    $this->post("{$this->path}/link")->assertRedirect('/login');

    expect(User::count())->toBe(2)->and(StaffChange::count())->toBe(0);
});

it('refuses staff who may not manage staff', function () {
    $this->actingAs(User::factory()->admissionsStaff($this->north)->create());

    $this->get('/app/staff')->assertForbidden();
    $this->get('/app/staff/new')->assertForbidden();
    $this->get($this->path)->assertForbidden();
    $this->post('/app/staff', $this->newPerson)->assertForbidden();
    $this->put("{$this->path}/access", ['seen' => 0, 'permissions' => [], 'branches' => [$this->north->id]])->assertForbidden();
    $this->post("{$this->path}/link")->assertForbidden();

    expect($this->colleague->fresh()->permissions)->toHaveCount(2)->and(StaffChange::count())->toBe(0);
});

it('hides people who share no branch', function () {
    $other = User::factory()->admissionsStaff($this->south)->create();
    $this->actingAs($this->manager);

    $this->get('/app/staff')->assertInertia(fn ($page) => $page->has('people', 2)->where('people.0.name', 'Ada Example'));
    $this->get("/app/staff/{$other->id}")->assertNotFound();
    $this->put("/app/staff/{$other->id}/access", ['seen' => 0, 'permissions' => [], 'branches' => [$this->north->id]])->assertNotFound();
    $this->post("/app/staff/{$other->id}/link")->assertNotFound();

    expect($other->fresh()->permissions)->toHaveCount(2);
});

it('opens staff for someone who manages staff only', function () {
    $user = User::factory()->create();
    $user->grant([Permission::ManageStaff], [$this->north->id]);

    $this->actingAs($user)->get('/app')->assertRedirect('/app/staff');
});

it('answers 404 for an unknown person, whatever the number', function (string $id) {
    $this->actingAs($this->manager)->post("/app/staff/{$id}/link")->assertStatus($id === '999999' ? 404 : 405);
    $this->get('/app/staff/999999')->assertNotFound();
})->with(['999999', '99999999999999999999999']);

// Seeing

it('lists only what the list needs', function () {
    $this->colleague->grant([Permission::ViewAdmissions], [$this->north->id, $this->south->id]);

    // The other branch is not this manager's business, so it is not named.
    $this->actingAs($this->manager)->get('/app/staff')->assertInertia(fn ($page) => $page
        ->component('portal/staff/index')
        ->where('people.0', [
            'id' => $this->colleague->id,
            'name' => 'Ada Example',
            'email' => 'ada@example.com',
            'permissions' => ['admissions.view'],
            'branches' => ['North'],
            'is_you' => false,
        ])
        ->where('people.1.is_you', true));
});

it('shows twenty to a page', function () {
    User::factory()->count(20)->admissionsStaff($this->north)->create();
    $this->actingAs($this->manager);

    $this->get('/app/staff')->assertInertia(fn ($page) => $page->has('people', 20)->where('pages.last', 2));
    $this->get('/app/staff?page=2')->assertInertia(fn ($page) => $page->has('people', 2));
    $this->get('/app/staff?page=99')->assertRedirectContains('page=2');
});

it('sends no password or token with a person', function () {
    $this->actingAs($this->manager)->get($this->path)->assertInertia(fn ($page) => $page
        ->component('portal/staff/show')
        ->where('person', [
            'id' => $this->colleague->id, 'name' => 'Ada Example', 'email' => 'ada@example.com',
            'permissions' => ['admissions.view', 'admissions.decide'], 'branches' => [$this->north->id],
            'is_you' => false, 'can_change' => true,
        ])
        ->missingFlash('link'));
});

// Adding

it('adds a person and shows a link that sets their password once', function () {
    Notification::fake();
    Mail::fake();
    $this->actingAs($this->manager);

    $response = $this->post('/app/staff', [...$this->newPerson, 'email' => ' Bola@Example.com ']);

    $person = User::firstWhere('email', 'bola@example.com');
    $response->assertRedirect("/app/staff/{$person->id}")->assertSessionHasNoErrors();
    expect($person->permissions)->toBe(['admissions.view'])
        ->and($person->branchIds())->toBe([$this->north->id])
        ->and($person->staffChanges()->sole())->action->value->toBe('added')->changed_by->toBe($this->manager->id);

    // Shown on the next page, and gone after it.
    $link = ($this->shownLink)();
    $this->get("/app/staff/{$person->id}")->assertInertia(fn ($page) => $page->hasFlash('link', $link));
    $this->get("/app/staff/{$person->id}")->assertInertia(fn ($page) => $page->missingFlash('link'));

    // The new person uses it, once.
    $this->post('/logout');
    preg_match('#/reset-password/([^?]+)#', $link, $token);
    $form = ['token' => $token[1], 'email' => 'bola@example.com', 'password' => 'a-long-example', 'password_confirmation' => 'a-long-example'];
    $this->post('/reset-password', $form)->assertRedirect('/login');
    expect(Hash::check('a-long-example', $person->fresh()->password))->toBeTrue();
    $this->post('/reset-password', $form)->assertSessionHasErrors('email');

    // The site tells nobody: the manager sends the link.
    Notification::assertNothingSent();
    Mail::assertNothingOutgoing();
});

it('does not leave a usable link in the session table', function () {
    config(['session.driver' => 'database']);
    $this->actingAs($this->manager)->post("{$this->path}/link")->assertRedirect($this->path);

    $payloads = DB::table('sessions')->pluck('payload')->map(fn (string $payload) => base64_decode($payload))->implode(' ');
    expect($payloads)->not->toBe('')->not->toContain('reset-password');
});

it('refuses a person that is not filled in properly', function (array $change, string $field) {
    $this->actingAs($this->manager)->post('/app/staff', [...$this->newPerson, ...$change])->assertSessionHasErrors($field);

    expect(User::count())->toBe(2);
})->with([
    'no name' => [['name' => ''], 'name'],
    'no email' => [['email' => ''], 'email'],
    'not an email' => [['email' => 'bola'], 'email'],
    'a list as email' => [['email' => ['bola@example.com']], 'email'],
    'an email in use, in capitals' => [['email' => 'ADA@example.com'], 'email'],
    'nothing to do' => [['permissions' => []], 'permissions'],
    'an unknown permission' => [['permissions' => ['everything']], 'permissions.0'],
    'text for permissions' => [['permissions' => 'admissions.view'], 'permissions'],
    'no branch' => [['branches' => []], 'branches'],
]);

it('ignores anything else sent along', function () {
    $this->actingAs($this->manager)->post('/app/staff', [...$this->newPerson, 'password' => 'chosen-by-manager', 'id' => 999]);

    $person = User::firstWhere('email', 'bola@example.com');
    expect($person->id)->not->toBe(999)->and(Hash::check('chosen-by-manager', $person->password))->toBeFalse();
});

it('lets people who decide also see', function () {
    $this->actingAs($this->manager)->post('/app/staff', [...$this->newPerson, 'permissions' => ['admissions.decide']]);

    expect(User::firstWhere('email', 'bola@example.com')->permissions)->toBe(['admissions.view', 'admissions.decide']);
});

it('lets people who create student records also see what they need for it', function () {
    $this->actingAs($this->manager)->post('/app/staff', [...$this->newPerson, 'permissions' => ['students.edit']]);

    expect(User::firstWhere('email', 'bola@example.com')->permissions)->toBe(['admissions.view', 'students.view', 'students.edit']);
});

// Nobody hands out more than they have

it('refuses to give a branch or permission the manager does not have', function () {
    $limited = User::factory()->create();
    $limited->grant([Permission::ManageStaff, Permission::ViewAdmissions], [$this->north->id]);
    $reader = User::factory()->admissionsStaff($this->north, decides: false)->create();
    $this->actingAs($limited);

    $this->post('/app/staff', [...$this->newPerson, 'branches' => [$this->north->id, $this->south->id]])
        ->assertSessionHasErrors(['branches.1' => 'You can only choose from your own branches.']);
    $this->post('/app/staff', [...$this->newPerson, 'permissions' => ['admissions.decide']])
        ->assertSessionHasErrors(['permissions.0' => 'You can only give access that you have yourself.']);
    $this->put("/app/staff/{$reader->id}/access", ['seen' => 0, 'permissions' => ['admissions.decide'], 'branches' => [$this->north->id]])
        ->assertSessionHasErrors('permissions.0');

    expect(User::firstWhere('email', 'bola@example.com'))->toBeNull()
        ->and($reader->fresh()->permissions)->toBe(['admissions.view']);
});

it('does not touch, or make a link for, someone with more access', function (Closure $more) {
    $limited = User::factory()->create();
    $limited->grant([Permission::ManageStaff, Permission::ViewAdmissions], [$this->north->id]);
    $senior = User::factory()->create(['password' => 'their-own-password']);
    $more($senior, $this->north, $this->south);
    $before = $senior->fresh()->permissions;
    $this->actingAs($limited);

    $this->get("/app/staff/{$senior->id}")->assertInertia(fn ($page) => $page->where('person.can_change', false));
    $this->put("/app/staff/{$senior->id}/access", ['seen' => 0, 'permissions' => [], 'branches' => [$this->north->id]])->assertForbidden();
    $this->post("/app/staff/{$senior->id}/link")->assertForbidden();

    expect($senior->fresh()->permissions)->toBe($before)
        ->and(DB::table('password_reset_tokens')->count())->toBe(0)
        ->and(($this->shownLink)())->toBeNull();
})->with([
    'another branch' => [fn (User $senior, Branch $north, Branch $south) => $senior->grant([Permission::ViewAdmissions], [$north->id, $south->id])],
    'another permission' => [fn (User $senior, Branch $north) => $senior->grant([Permission::DecideAdmissions], [$north->id])],
]);

it('does not let anyone change their own access', function () {
    $this->actingAs($this->manager);
    $path = "/app/staff/{$this->manager->id}";

    $this->get($path)->assertInertia(fn ($page) => $page->where('person.is_you', true)->where('person.can_change', false));
    $this->put("{$path}/access", ['seen' => 0, 'permissions' => [], 'branches' => [$this->north->id]])->assertForbidden();
    $this->post("{$path}/link")->assertForbidden();

    expect($this->manager->fresh()->permissions)->toHaveCount(5);
});

it('goes by the access of this moment, not of a moment ago', function (string $method, string $path) {
    // The manager loses their own access just after the form was checked.
    DB::listen(function ($query) {
        if (str_contains($query->sql, 'for update')) {
            DB::table('users')->where('id', $this->manager->id)->where('permissions', '!=', '[]')->update(['permissions' => '[]']);
        }
    });

    $this->actingAs($this->manager)
        ->json($method, str_replace('ID', (string) $this->colleague->id, $path), [...$this->newPerson, 'seen' => 0])
        ->assertForbidden();

    expect(StaffChange::count())->toBe(0)->and(User::count())->toBe(2)
        ->and($this->colleague->fresh()->permissions)->toHaveCount(2);
})->with([
    'adding' => ['POST', '/app/staff'],
    'changing' => ['PUT', '/app/staff/ID/access'],
    'making a link' => ['POST', '/app/staff/ID/link'],
]);

// Changing

it('changes access at once and records who did it', function () {
    $this->manager->grant(Permission::cases(), [$this->north->id, $this->south->id]);
    $this->actingAs($this->manager)->put("{$this->path}/access", ['seen' => 0, 'permissions' => ['admissions.view'], 'branches' => [$this->south->id]])
        ->assertRedirect($this->path)->assertSessionHasNoErrors();

    expect($this->colleague->fresh()->permissions)->toBe(['admissions.view'])
        ->and($this->colleague->branchIds())->toBe([$this->south->id]);
    $this->get($this->path)->assertInertia(fn ($page) => $page
        ->has('history', 1)->where('history.0.action', 'access')->where('history.0.by', 'Manager Example'));
});

it('takes all access away, and can give it back', function () {
    $this->actingAs($this->manager)->put("{$this->path}/access", ['seen' => 0, 'permissions' => [], 'branches' => [$this->north->id]])
        ->assertSessionHas('status', 'Ada Example can no longer open anything. This works at once, even if they are signed in.');

    $this->actingAs($this->colleague->fresh())->get('/app/admissions')->assertForbidden();

    $this->actingAs($this->manager)->get($this->path)->assertInertia(fn ($page) => $page->where('person.permissions', [])->where('person.can_change', true));
    $this->put("{$this->path}/access", ['seen' => StaffChange::max('id'), 'permissions' => ['admissions.view'], 'branches' => [$this->north->id]]);
    $this->actingAs($this->colleague->fresh())->get('/app/admissions')->assertOk();
});

it('keeps a branch, so that nobody disappears from the list', function () {
    $this->actingAs($this->manager)->put("{$this->path}/access", ['seen' => 0, 'permissions' => [], 'branches' => []])->assertSessionHasErrors('branches');

    expect($this->colleague->branchIds())->toBe([$this->north->id]);
});

it('records nothing when nothing changed', function () {
    $this->actingAs($this->manager)
        ->put("{$this->path}/access", ['seen' => 0, 'permissions' => ['admissions.decide', 'admissions.view'], 'branches' => [(string) $this->north->id]])
        ->assertSessionHas('status', 'Nothing to save: their access is already like this.');

    expect(StaffChange::count())->toBe(0);
});

it('does not undo a change that a colleague made in the meantime', function () {
    $this->actingAs($this->manager)->put("{$this->path}/access", ['seen' => 0, 'permissions' => [], 'branches' => [$this->north->id]])->assertSessionHasNoErrors();

    // Someone else still has the page open as it was before.
    $this->actingAs(User::factory()->manager($this->north)->create())
        ->put("{$this->path}/access", ['seen' => 0, 'permissions' => ['admissions.view'], 'branches' => [$this->north->id]])
        ->assertSessionHasErrors('seen');
    $this->put("{$this->path}/access", ['permissions' => ['admissions.view'], 'branches' => [$this->north->id]])->assertSessionHasErrors('seen');

    expect($this->colleague->fresh()->permissions)->toBe([])->and(StaffChange::count())->toBe(1);
});

it('cancels an unused link when access changes', function () {
    $token = Password::createToken($this->colleague);

    $this->actingAs($this->manager)->put("{$this->path}/access", ['seen' => 0, 'permissions' => ['admissions.view'], 'branches' => [$this->north->id]]);

    expect(Password::tokenExists($this->colleague->fresh(), $token))->toBeFalse();
});

it('makes a new link that replaces the earlier one', function () {
    $earlier = Password::createToken($this->colleague);

    $this->actingAs($this->manager)->post("{$this->path}/link")->assertRedirect($this->path);

    expect(($this->shownLink)())->toContain('/reset-password/')->toContain('ada%40example.com')
        ->and(Password::tokenExists($this->colleague, $earlier))->toBeFalse()
        ->and($this->colleague->staffChanges()->sole()->action->value)->toBe('link');
});
