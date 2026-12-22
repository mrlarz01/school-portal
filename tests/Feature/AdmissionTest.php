<?php

use App\Enums\ApplicationStatus;
use App\Models\AdmissionApplication;
use App\Models\SchoolClass;
use App\Models\User;
use App\Support\SchoolSettings;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

beforeEach(function () {
    $this->class = SchoolClass::factory()->create();
    $this->form = [
        'submission_key' => (string) Str::uuid(),
        'student_name' => 'Ada Example',
        'student_email' => '',
        'student_phone' => '',
        'date_of_birth' => '2018-03-14',
        'gender' => 'female',
        'student_identity' => '',
        'birth_record' => '',
        'recent_school' => '',
        'address' => '1 Example Road, Lagos',
        'guardian_name' => 'Grace Example',
        'guardian_email' => 'Grace@Example.com',
        'guardian_phone' => '0803 123 4567',
        'guardian_identity' => '',
        'branch_id' => $this->class->branch_id,
        'class_id' => $this->class->id,
    ];
});

it('saves one pending application and shows its reference', function () {
    $this->post('/admission', $this->form)->assertRedirect('/admission/received');

    $application = AdmissionApplication::sole();
    expect($application->status)->toBe(ApplicationStatus::Pending)
        ->and($application->guardian_email)->toBe('grace@example.com')
        ->and($application->guardian_phone)->toBe('+2348031234567')
        ->and($application->student_email)->toBeNull()
        ->and($application->class_id)->toBe($this->class->id);

    $this->get('/admission/received')->assertInertia(fn ($page) => $page
        ->component('admission/received')
        ->where('reference', $application->reference)
        ->missing('application'));
});

it('creates no user account', function () {
    $this->post('/admission', $this->form);

    expect(User::count())->toBe(0);
});

it('saves one application when the same form is sent twice', function () {
    $this->post('/admission', $this->form)->assertRedirect('/admission/received');
    $this->post('/admission', $this->form)->assertRedirect('/admission/received');

    expect(AdmissionApplication::count())->toBe(1);
});

it('has no confirmation to show someone who has not applied', function () {
    $this->get('/admission/received')->assertRedirect('/admission');
});

it('names every required field that is missing', function () {
    $this->post('/admission', ['submission_key' => (string) Str::uuid()])->assertSessionHasErrors([
        'student_name' => "Enter the student's full name.",
        'date_of_birth' => "Enter the student's date of birth.",
        'gender' => 'Choose a gender.',
        'address' => 'Enter the home address.',
        'guardian_name' => "Enter the guardian's full name.",
        'guardian_email' => "Enter the guardian's email.",
        'guardian_phone' => "Enter the guardian's phone number.",
        'branch_id' => 'Choose a branch.',
        'class_id' => 'Choose a class.',
    ]);

    expect(AdmissionApplication::count())->toBe(0);
});

it('refuses bad values', function (string $field, mixed $value) {
    $this->post('/admission', [...$this->form, $field => $value])->assertSessionHasErrors($field);

    expect(AdmissionApplication::count())->toBe(0);
})->with([
    'two-digit phone' => ['guardian_phone', '12'],
    'bad student phone' => ['student_phone', 'abc'],
    'bad email' => ['guardian_email', 'grace@'],
    'birth date in the future' => ['date_of_birth', '2999-01-01'],
    'birth date long ago' => ['date_of_birth', '1015-01-01'],
    'unknown gender' => ['gender', 'x'],
    'short identity number' => ['guardian_identity', '123'],
    'unknown branch' => ['branch_id', 999999],
    'list instead of text' => ['student_name', ['a']],
    'list instead of a branch' => ['branch_id', ['a']],
    'name too long' => ['student_name', str_repeat('a', 256)],
    'bad key' => ['submission_key', 'not-a-uuid'],
]);

it('refuses a class from another branch', function () {
    $other = SchoolClass::factory()->create();

    $this->post('/admission', [...$this->form, 'class_id' => $other->id])->assertSessionHasErrors('class_id');
});

it('refuses a class from another branch in the database too', function () {
    $other = SchoolClass::factory()->create();

    AdmissionApplication::factory()->create(['branch_id' => $this->class->branch_id, 'class_id' => $other->id]);
})->throws(QueryException::class);

it('ignores a status sent by the visitor', function () {
    $this->post('/admission', [...$this->form, 'status' => 'approved', 'reference' => 'ADM-CHOSEN']);

    $application = AdmissionApplication::sole();
    expect($application->status)->toBe(ApplicationStatus::Pending)->and($application->reference)->not->toBe('ADM-CHOSEN');
});

it('follows the identity number format of the school country', function (string $country, string $valid, string $stored) {
    app(SchoolSettings::class)->set('country', $country);
    $form = [...$this->form, 'guardian_phone' => '+2348031234567', 'guardian_identity' => $valid];

    $this->post('/admission', $form)->assertSessionHasNoErrors();

    expect(AdmissionApplication::sole()->guardian_identity)->toBe($stored);
})->with([
    ['NG', '1234 5678 901', '12345678901'],
    ['PK', '12345-1234567-1', '1234512345671'],
    ['GB', 'ab 12 34 56 c', 'AB123456C'],
]);

it('encrypts identity numbers in the database', function () {
    $this->post('/admission', [...$this->form, 'student_identity' => '12345678901', 'birth_record' => 'BR-7788']);

    $row = DB::table('admission_applications')->sole();
    expect($row->student_identity)->not->toContain('12345678901')
        ->and($row->birth_record)->not->toContain('BR-7788')
        ->and(AdmissionApplication::sole()->student_identity)->toBe('12345678901');
});

it('offers only the id and name of branches and classes', function () {
    $this->get('/admission')->assertInertia(fn ($page) => $page->where('branches', [[
        'id' => $this->class->branch_id,
        'name' => $this->class->branch->name,
        'classes' => [['id' => $this->class->id, 'name' => $this->class->name]],
    ]]));
});

it('limits submissions, and returns the visitor to the form with a message', function () {
    foreach (range(1, 10) as $i) {
        $this->post('/admission', [...$this->form, 'submission_key' => (string) Str::uuid()])->assertRedirect('/admission/received');
    }

    $this->from('/admission')
        ->post('/admission', [...$this->form, 'submission_key' => (string) Str::uuid()])
        ->assertRedirect('/admission')
        ->assertSessionHasErrors(['form' => 'Too many applications were sent from this connection. Wait a minute and try again.']);

    expect(AdmissionApplication::count())->toBe(10);
});
