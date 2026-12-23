<?php

use App\Enums\ApplicationStatus;
use App\Enums\Permission;
use App\Models\AdmissionApplication;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    $this->class = SchoolClass::factory()->create(['name' => 'Grade 2']);
    $this->branch = $this->class->branch;
    $this->staff = User::factory()->manager($this->branch)->create(['name' => 'Office Example']);
    $this->application = AdmissionApplication::factory()->accepted()->create(['class_id' => $this->class->id]);
    $this->path = "/app/admissions/{$this->application->reference}";
    $this->reader = fn (Permission ...$permissions): User => tap(User::factory()->create(), fn (User $user) => $user->grant($permissions, [$this->branch->id]));
});

// Who gets in

it('sends signed-out visitors to login', function () {
    $student = Student::factory()->create(['class_id' => $this->class->id]);

    $this->get('/app/students')->assertRedirect('/login');
    $this->get("/app/students/{$student->number}")->assertRedirect('/login');
    $this->post("{$this->path}/student")->assertRedirect('/login');

    expect(Student::count())->toBe(1);
});

it('refuses accounts without the permission, even in the right branch', function () {
    $student = Student::factory()->create(['class_id' => $this->class->id]);

    $this->actingAs(($this->reader)(Permission::ViewAdmissions, Permission::DecideAdmissions));
    $this->get('/app/students')->assertForbidden();
    $this->get("/app/students/{$student->number}")->assertForbidden();
    $this->post("{$this->path}/student")->assertForbidden();

    // Seeing students is not enough to add one.
    $this->actingAs(($this->reader)(Permission::ViewAdmissions, Permission::ViewStudents));
    $this->get('/app/students')->assertOk();
    $this->get($this->path)->assertInertia(fn ($page) => $page->where('can_enrol', false));
    $this->post("{$this->path}/student")->assertForbidden();

    // Nor is adding, for someone who may not open the application.
    $this->actingAs(($this->reader)(Permission::ViewStudents, Permission::EditStudents));
    $this->post("{$this->path}/student")->assertForbidden();

    expect(Student::count())->toBe(1);
});

it('hides other branches completely', function () {
    $here = Student::factory()->create(['class_id' => $this->class->id]);
    $other = Student::factory()->create();
    $application = AdmissionApplication::factory()->accepted()->create();
    $this->actingAs($this->staff);

    $this->get('/app/students')->assertInertia(fn ($page) => $page
        ->has('students', 1)
        ->where('students.0.number', $here->number)
        ->where('total', 1)
        ->where('classes', ['Grade 2'])
        ->has('branches', 1));

    // Asking for the other branch by number changes nothing.
    $this->get("/app/students?branch={$other->branch_id}")->assertInertia(fn ($page) => $page
        ->has('students', 1)
        ->where('students.0.number', $here->number)
        ->where('filter.branch', null));

    $this->get("/app/students/{$other->number}")->assertNotFound();
    $this->post("/app/admissions/{$application->reference}/student")->assertNotFound();

    expect(Student::count())->toBe(2);
});

it('opens students for someone who sees only those', function () {
    $this->actingAs(($this->reader)(Permission::ViewStudents, Permission::ManageStaff))->get('/app')->assertRedirect('/app/students');
});

it('keeps records out of browser and proxy storage', function () {
    $student = Student::factory()->create(['class_id' => $this->class->id]);
    $response = $this->actingAs($this->staff)->get("/app/students/{$student->number}");

    expect($response->headers->get('Cache-Control'))->toContain('no-store')
        ->and($response->viewData('page'))->toHaveKey('encryptHistory', true);
});

// Creating a record

it('copies an accepted application into a student record', function () {
    Notification::fake();
    Mail::fake();
    $this->application->update([
        'student_email' => 'child@example.com', 'student_phone' => '+2348030000001', 'student_identity' => '12345678901',
        'birth_record' => 'B-77', 'recent_school' => 'Old Example School', 'guardian_identity' => '10987654321',
    ]);

    $response = $this->actingAs($this->staff)->post("{$this->path}/student");

    $student = Student::sole();
    $response->assertRedirect("/app/students/{$student->number}")->assertSessionHas('status', 'Student record created. The family has not been told: contact them yourself.');
    $from = $this->application->fresh();
    expect($student->number)->toMatch('/^STU-[A-Z0-9]{8}$/')
        ->and($student->only('branch_id', 'class_id', 'address', 'recent_school', 'birth_record', 'gender', 'guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity'))
        ->toBe($from->only('branch_id', 'class_id', 'address', 'recent_school', 'birth_record', 'gender', 'guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity'))
        ->and($student->name)->toBe($from->student_name)
        ->and($student->email)->toBe('child@example.com')
        ->and($student->phone)->toBe('+2348030000001')
        ->and($student->identity)->toBe('12345678901')
        ->and($student->date_of_birth->toDateString())->toBe($from->date_of_birth->toDateString())
        ->and($student->admission_application_id)->toBe($from->id)
        ->and($student->created_by)->toBe($this->staff->id);

    // No sign-in account, and nobody is told.
    expect(User::count())->toBe(1);
    Notification::assertNothingSent();
    Mail::assertNothingOutgoing();
});

it('stores identity numbers unreadable', function () {
    $this->application->update(['student_identity' => '12345678901', 'birth_record' => 'B-77', 'guardian_identity' => '10987654321']);
    $this->actingAs($this->staff)->post("{$this->path}/student");

    $stored = json_encode(DB::table('students')->first());
    expect($stored)->not->toContain('12345678901')->not->toContain('B-77')->not->toContain('10987654321');
});

it('makes one record when the button is pressed twice', function () {
    $this->actingAs($this->staff)->post("{$this->path}/student");
    $this->post("{$this->path}/student")->assertRedirect('/app/students/'.Student::sole()->number)->assertSessionHasNoErrors();

    expect(Student::count())->toBe(1);
});

it('cannot hold two records for one application, whoever writes them', function () {
    Student::factory()->create(['admission_application_id' => $this->application->id, 'class_id' => $this->class->id]);

    expect(fn () => Student::factory()->create(['admission_application_id' => $this->application->id, 'class_id' => $this->class->id]))
        ->toThrow(QueryException::class);
});

it('refuses an application that is not accepted', function (ApplicationStatus $status) {
    $this->application->forceFill(['status' => $status])->save();

    $this->actingAs($this->staff)->from($this->path)->post("{$this->path}/student")
        ->assertRedirect($this->path)
        ->assertSessionHasErrors(['student' => "This application is now marked as {$status->value}. Only an accepted one can become a student record."]);
    $this->get($this->path)->assertInertia(fn ($page) => $page->where('can_enrol', false));

    expect(Student::count())->toBe(0);
})->with([ApplicationStatus::Pending, ApplicationStatus::Declined]);

it('takes nothing from the form', function () {
    $other = SchoolClass::factory()->create();
    $this->actingAs($this->staff)->post("{$this->path}/student", [
        'name' => 'Changed', 'class_id' => $other->id, 'branch_id' => $other->branch_id, 'number' => 'STU-CHOSEN01', 'created_by' => 999,
    ]);

    expect(Student::sole())
        ->name->toBe($this->application->student_name)
        ->class_id->toBe($this->class->id)
        ->number->not->toBe('STU-CHOSEN01')
        ->created_by->toBe($this->staff->id);
});

it('keeps the decision once there is a student record', function () {
    $this->actingAs($this->staff)->get($this->path)->assertInertia(fn ($page) => $page
        ->where('student', null)->where('can_enrol', true)->where('can_decide', true));
    $this->post("{$this->path}/student");

    $this->get($this->path)->assertInertia(fn ($page) => $page
        ->where('student', Student::sole()->number)->where('can_enrol', false)->where('can_decide', false));
    $this->from($this->path)->post("{$this->path}/decision", ['status' => 'declined', 'from' => 'accepted'])
        ->assertRedirect($this->path)
        ->assertSessionHasErrors(['student' => 'This application has a student record, so its decision can no longer change.']);

    expect($this->application->fresh()->status)->toBe(ApplicationStatus::Accepted);
});

// The list

it('lists only what the list needs', function () {
    $student = Student::factory()->create(['class_id' => $this->class->id]);

    $this->actingAs($this->staff)->get('/app/students')->assertInertia(fn ($page) => $page
        ->component('portal/students/index')
        ->where('students', [[
            'number' => $student->number, 'name' => $student->name, 'class' => 'Grade 2', 'branch' => $this->branch->name,
        ]]));
});

it('filters by branch and by class, and ignores a filter it does not know', function () {
    $nursery = SchoolClass::factory()->create(['name' => 'Nursery', 'branch_id' => $this->branch->id]);
    $sameName = SchoolClass::factory()->create(['name' => 'Grade 2']);
    $this->staff->grant(Permission::cases(), [$this->branch->id, $sameName->branch_id]);
    foreach (['Ada' => $this->class, 'Bola' => $nursery, 'Chidi' => $sameName] as $name => $class) {
        Student::factory()->create(['name' => $name, 'class_id' => $class->id]);
    }
    $this->actingAs($this->staff);
    $shown = fn (string $query) => array_column($this->get("/app/students{$query}")->assertOk()->viewData('page')['props']['students'], 'name');

    expect($shown(''))->toBe(['Ada', 'Bola', 'Chidi'])
        ->and($shown('?class=Grade+2'))->toBe(['Ada', 'Chidi'])
        ->and($shown("?class=Grade+2&branch={$this->branch->id}"))->toBe(['Ada'])
        ->and($shown("?branch={$sameName->branch_id}"))->toBe(['Chidi'])
        ->and($shown('?class=Nowhere'))->toBe(['Ada', 'Bola', 'Chidi'])
        ->and($shown('?class[]=Nursery&branch[]=1'))->toBe(['Ada', 'Bola', 'Chidi']);

    // A branch offers its own classes only, so a class it does not have is dropped.
    $this->get("/app/students?class=Nursery&branch={$sameName->branch_id}")->assertInertia(fn ($page) => $page
        ->where('classes', ['Grade 2'])->where('filter.class', null)->has('students', 1));
});

it('sorts by name whatever the capitals, twenty to a page, and keeps the filter', function () {
    Student::factory()->create(['name' => 'ada example', 'class_id' => $this->class->id]);
    Student::factory()->count(20)->create(['name' => 'Bola Example', 'class_id' => $this->class->id]);

    $this->actingAs($this->staff)->get('/app/students?class=Grade+2')->assertInertia(fn ($page) => $page
        ->has('students', 20)
        ->where('students.0.name', 'ada example')
        ->where('total', 21)
        ->where('pages.next', fn (string $url) => str_contains($url, 'class=Grade') && str_contains($url, 'page=2')));
    $this->get('/app/students?page=99')->assertRedirectContains('page=2');
});

it('shows an empty list to someone who has no branch yet', function () {
    $user = User::factory()->create();
    $user->grant([Permission::ViewStudents], []);

    $this->actingAs($user)->get('/app/students')->assertInertia(fn ($page) => $page->has('students', 0)->has('branches', 0));
});

// One student

it('shows the whole record, with identity numbers readable', function () {
    $this->application->update(['student_identity' => '12345678901']);
    $this->actingAs($this->staff)->post("{$this->path}/student");
    $student = Student::sole();

    $this->get("/app/students/{$student->number}")->assertInertia(fn ($page) => $page
        ->component('portal/students/show')
        ->where('student.name', $student->name)
        ->where('student.identity', '12345678901')
        ->where('student.class', 'Grade 2')
        ->where('student.created_by', 'Office Example')
        ->where('student.application', $this->application->reference)
        ->missing('student.id')
        ->missing('student.branch_id'));
});

it('returns a real 404 for an unknown number', function () {
    $this->actingAs($this->staff)->get('/app/students/STU-NOTHING1')->assertNotFound();
});

// Access that came before this screen

it('gives the new permissions only to accounts that could do everything before', function () {
    $everything = ($this->reader)(Permission::ViewAdmissions, Permission::DecideAdmissions, Permission::ManageStaff);
    $some = ($this->reader)(Permission::ViewAdmissions, Permission::DecideAdmissions);
    $none = User::factory()->create();

    $migration = require database_path('migrations/2026_12_24_000001_create_students_table.php');
    $migration->extendFullAccess();
    $migration->extendFullAccess();

    expect($everything->fresh()->permissions)->toEqualCanonicalizing(array_column(Permission::cases(), 'value'))
        ->and($some->fresh()->permissions)->toBe(['admissions.view', 'admissions.decide'])
        ->and($none->fresh()->permissions)->toBe([]);
});
