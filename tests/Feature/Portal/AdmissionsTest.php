<?php

use App\Enums\ApplicationStatus;
use App\Enums\Permission;
use App\Models\AdmissionApplication;
use App\Models\AdmissionDecision;
use App\Models\Branch;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Testing\TestResponse;

beforeEach(function () {
    $this->class = SchoolClass::factory()->create();
    $this->branch = $this->class->branch;
    $this->staff = User::factory()->admissionsStaff($this->branch)->create(['name' => 'Office Example']);
    $this->application = AdmissionApplication::factory()->create(['class_id' => $this->class->id]);
    $this->path = "/app/admissions/{$this->application->reference}";
    $this->decide = fn (string $status, string $from = 'pending'): TestResponse => $this
        ->from($this->path)->post("{$this->path}/decision", ['status' => $status, 'from' => $from]);
});

// Who gets in

it('sends signed-out visitors to login', function () {
    $this->get('/app/admissions')->assertRedirect('/login');
    $this->get($this->path)->assertRedirect('/login');
    ($this->decide)('accepted')->assertRedirect('/login');

    expect($this->application->fresh()->status)->toBe(ApplicationStatus::Pending);
});

it('refuses an account without permission, even one in the right branch', function () {
    $user = User::factory()->create();
    $user->grant([], [$this->branch->id]);
    $this->actingAs($user);

    $this->get('/app/admissions')->assertForbidden();
    $this->get($this->path)->assertForbidden();
    ($this->decide)('accepted')->assertForbidden();

    expect($this->application->fresh()->status)->toBe(ApplicationStatus::Pending);
});

it('lets someone who may only read look, but not decide', function () {
    $this->actingAs(User::factory()->admissionsStaff($this->branch, decides: false)->create());

    $this->get($this->path)->assertOk()->assertInertia(fn ($page) => $page->where('can_decide', false));
    ($this->decide)('accepted')->assertForbidden();

    expect($this->application->fresh()->status)->toBe(ApplicationStatus::Pending);
});

it('hides other branches completely', function () {
    $other = AdmissionApplication::factory()->create();
    $this->actingAs($this->staff);

    $this->get('/app/admissions')->assertInertia(fn ($page) => $page
        ->has('applications', 1)
        ->where('applications.0.reference', $this->application->reference)
        ->where('counts.all', 1)
        ->has('branches', 1));

    // Asking for the other branch by number changes nothing.
    $this->get("/app/admissions?branch={$other->branch_id}")->assertInertia(fn ($page) => $page
        ->has('applications', 1)
        ->where('applications.0.reference', $this->application->reference)
        ->where('filter.branch', null));

    $this->get("/app/admissions/{$other->reference}")->assertNotFound();
    $this->post("/app/admissions/{$other->reference}/decision", ['status' => 'accepted', 'from' => 'pending'])->assertNotFound();

    expect($other->fresh()->status)->toBe(ApplicationStatus::Pending);
});

it('stops access as soon as it is removed', function () {
    $this->actingAs($this->staff)->get('/app/admissions')->assertOk();

    $this->staff->grant([], []);

    $this->get('/app/admissions')->assertForbidden();
});

it('shows an empty list to someone who has no branch yet', function () {
    $user = User::factory()->create();
    $user->grant([Permission::ViewAdmissions], []);

    $this->actingAs($user)->get('/app/admissions')->assertInertia(fn ($page) => $page->has('applications', 0)->has('branches', 0));
});

it('opens the applications for staff, and the waiting page for everyone else', function () {
    $this->actingAs($this->staff)->get('/app')->assertRedirect('/app/admissions');
    $this->actingAs(User::factory()->create())->get('/app')->assertInertia(fn ($page) => $page->component('portal-unavailable'));
});

it('keeps records out of browser and proxy storage', function () {
    $response = $this->actingAs($this->staff)->get($this->path);

    expect($response->headers->get('Cache-Control'))->toContain('no-store');
    $response->assertInertia(fn ($page) => $page->component('portal/admissions/show'));
    expect($response->viewData('page'))->toHaveKey('encryptHistory', true);
});

it('makes kept pages unreadable at sign-out', function () {
    $this->actingAs($this->staff)->post('/logout')->assertRedirect('/login');

    expect($this->get('/login')->viewData('page'))->toHaveKey('clearHistory', true);
});

// The list

it('lists only what the list needs', function () {
    $this->actingAs($this->staff)->get('/app/admissions')->assertInertia(fn ($page) => $page
        ->component('portal/admissions/index')
        ->where('applications', [[
            'reference' => $this->application->reference,
            'student' => $this->application->student_name,
            'class' => $this->class->name,
            'branch' => $this->branch->name,
            'status' => 'pending',
            'applied_at' => $this->application->created_at->toIso8601String(),
        ]]));
});

it('starts with pending applications and filters by status', function () {
    $accepted = AdmissionApplication::factory()->create(['class_id' => $this->class->id]);
    $accepted->forceFill(['status' => ApplicationStatus::Accepted])->save();
    $this->actingAs($this->staff);
    $shown = fn (string $query) => array_column($this->get("/app/admissions{$query}")->assertOk()->viewData('page')['props']['applications'], 'reference');

    expect($shown(''))->toBe([$this->application->reference])
        ->and($shown('?status=accepted'))->toBe([$accepted->reference])
        ->and($shown('?status=declined'))->toBe([])
        ->and($shown('?status=all'))->toHaveCount(2)
        ->and($shown('?status=nonsense'))->toBe([$this->application->reference])
        ->and($shown('?status[]=all&branch[]=1'))->toBe([$this->application->reference]);

    $this->get('/app/admissions')->assertInertia(fn ($page) => $page
        ->where('counts', ['pending' => 1, 'accepted' => 1, 'declined' => 0, 'all' => 2]));
});

it('filters by one of your branches', function () {
    $second = SchoolClass::factory()->create();
    $this->staff->grant(Permission::cases(), [$this->branch->id, $second->branch_id]);
    AdmissionApplication::factory()->create(['class_id' => $second->id]);
    $this->actingAs($this->staff);

    $this->get('/app/admissions')->assertInertia(fn ($page) => $page->has('applications', 2));
    $this->get("/app/admissions?branch={$second->branch_id}")->assertInertia(fn ($page) => $page
        ->has('applications', 1)
        ->where('applications.0.branch', $second->branch->name)
        ->where('counts.all', 1));
});

it('shows the newest first, twenty to a page, and keeps the filter', function () {
    AdmissionApplication::factory()->count(20)->create(['class_id' => $this->class->id, 'created_at' => now()->addMinute()]);

    $this->actingAs($this->staff)->get('/app/admissions?status=all')->assertInertia(fn ($page) => $page
        ->has('applications', 20)
        ->where('pages.last', 2)
        ->where('pages.next', fn (string $url) => str_contains($url, 'status=all') && str_contains($url, 'page=2')));

    $this->get('/app/admissions?status=all&page=2')->assertInertia(fn ($page) => $page
        ->has('applications', 1)
        ->where('applications.0.reference', $this->application->reference));
});

it('sends a page number past the end to the last page', function () {
    $this->actingAs($this->staff)->get('/app/admissions?status=all&page=99')
        ->assertRedirect()->assertRedirectContains('status=all')->assertRedirectContains('page=1');
});

// One application

it('shows the whole application, with identity numbers readable', function () {
    $this->application->update(['student_identity' => '12345678901', 'address' => '7 Example Road']);

    $this->actingAs($this->staff)->get($this->path)->assertInertia(fn ($page) => $page
        ->where('application.student_name', $this->application->student_name)
        ->where('application.student_identity', '12345678901')
        ->where('application.address', '7 Example Road')
        ->where('application.date_of_birth', $this->application->date_of_birth->toDateString())
        ->missing('application.id')
        ->missing('application.submission_key')
        ->where('can_decide', true)
        ->where('history', []));
});

it('returns a real 404 for an unknown reference', function () {
    $this->actingAs($this->staff)->get('/app/admissions/ADM-NOTHING1')->assertNotFound();
});

// Deciding

it('records a decision and who made it', function (string $status) {
    $this->actingAs($this->staff);

    ($this->decide)($status)->assertRedirect($this->path)
        ->assertSessionHas('status', "Marked as {$status}. The family has not been told: contact them yourself.");

    expect($this->application->fresh()->status->value)->toBe($status);
    $this->get($this->path)->assertInertia(fn ($page) => $page
        ->has('history', 1)
        ->where('history.0.status', $status)
        ->where('history.0.by', 'Office Example'));
})->with(['accepted', 'declined']);

it('creates no account and sends nothing when accepting', function () {
    Notification::fake();
    Mail::fake();

    $this->actingAs($this->staff);
    ($this->decide)('accepted');

    expect(User::count())->toBe(1);
    Notification::assertNothingSent();
    Mail::assertNothingOutgoing();
});

it('lets staff change a decision, and keeps both in the history', function () {
    $this->actingAs($this->staff);
    ($this->decide)('declined');
    ($this->decide)('pending', from: 'declined');

    expect($this->application->fresh()->status)->toBe(ApplicationStatus::Pending)
        ->and($this->application->decisions()->pluck('status')->all())->toBe([ApplicationStatus::Pending, ApplicationStatus::Declined]);
});

it('records one decision when the button is pressed twice', function () {
    $this->actingAs($this->staff);
    ($this->decide)('accepted')->assertSessionHasNoErrors();
    ($this->decide)('accepted')->assertSessionHasNoErrors();

    expect(AdmissionDecision::count())->toBe(1);
});

it('does not overwrite what a colleague has just decided', function () {
    $this->actingAs($this->staff);
    ($this->decide)('declined');

    ($this->decide)('accepted', from: 'pending')->assertRedirect($this->path)->assertSessionHasErrors([
        'status' => 'A colleague has just marked this application as declined. Check it, then decide again.',
    ]);

    expect($this->application->fresh()->status)->toBe(ApplicationStatus::Declined)
        ->and(AdmissionDecision::count())->toBe(1);
});

it('leaves nothing behind when an application is deleted', function () {
    $this->actingAs($this->staff);
    ($this->decide)('accepted');

    $this->application->delete();

    expect(AdmissionDecision::count())->toBe(0);
});

it('refuses decisions it does not know', function (array $input) {
    $this->actingAs($this->staff)->from($this->path)->post("{$this->path}/decision", $input)->assertSessionHasErrors();

    expect($this->application->fresh()->status)->toBe(ApplicationStatus::Pending);
})->with([
    'nothing' => [[]],
    'unknown status' => [['status' => 'enrolled', 'from' => 'pending']],
    'a list' => [['status' => ['accepted'], 'from' => 'pending']],
    'no starting point' => [['status' => 'accepted']],
]);

it('ignores anything else sent along', function () {
    $other = Branch::factory()->create();
    $this->actingAs($this->staff)->post("{$this->path}/decision", [
        'status' => 'accepted', 'from' => 'pending', 'branch_id' => $other->id, 'user_id' => 999, 'student_name' => 'Changed',
    ]);

    $after = $this->application->fresh();
    expect($after->branch_id)->toBe($this->branch->id)
        ->and($after->student_name)->toBe($this->application->student_name)
        ->and(AdmissionDecision::sole()->user_id)->toBe($this->staff->id);
});
