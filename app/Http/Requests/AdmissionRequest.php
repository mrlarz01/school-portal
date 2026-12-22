<?php

namespace App\Http\Requests;

use App\Support\IdentityFormat;
use App\Support\PhoneNumber;
use App\Support\SchoolSettings;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/** The browser checks each step first; this checks everything again. */
class AdmissionRequest extends FormRequest
{
    /** @return array<string, list<string|Closure|ValidationRule|\Stringable>> */
    public function rules(): array
    {
        return [
            'submission_key' => ['required', 'uuid'],

            'student_name' => ['required', 'string', 'max:255'],
            'student_email' => ['nullable', 'string', 'email', 'max:255'],
            'student_phone' => ['bail', 'nullable', 'string', 'max:30', $this->phoneRule()],
            'date_of_birth' => ['bail', 'required', 'date_format:Y-m-d', 'after:1950-01-01', 'before:today'],
            'gender' => ['required', Rule::in(['male', 'female'])],

            'student_identity' => ['bail', 'nullable', 'string', 'max:30', $this->identityRule()],
            'birth_record' => ['nullable', 'string', 'max:30'],
            'recent_school' => ['nullable', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:500'],

            'guardian_name' => ['required', 'string', 'max:255'],
            'guardian_email' => ['required', 'string', 'email', 'max:255'],
            'guardian_phone' => ['bail', 'required', 'string', 'max:30', $this->phoneRule()],
            'guardian_identity' => ['bail', 'nullable', 'string', 'max:30', $this->identityRule()],

            'branch_id' => ['bail', 'required', 'integer', 'exists:branches,id'],
            'class_id' => ['bail', 'required', 'integer', Rule::exists('classes', 'id')->where('branch_id', $this->integer('branch_id'))],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'student_name.required' => "Enter the student's full name.",
            'student_email.email' => 'Enter a valid email, such as name@example.com.',
            'date_of_birth.required' => "Enter the student's date of birth.",
            'date_of_birth.*' => 'Enter a real date of birth, before today.',
            'gender.*' => 'Choose a gender.',
            'address.required' => 'Enter the home address.',
            'guardian_name.required' => "Enter the guardian's full name.",
            'guardian_email.required' => "Enter the guardian's email.",
            'guardian_email.email' => 'Enter a valid email, such as name@example.com.',
            'guardian_phone.required' => "Enter the guardian's phone number.",
            'branch_id.*' => 'Choose a branch.',
            'class_id.*' => 'Choose a class.',
        ];
    }

    /** @return array<string, mixed> Validated answers in their stored spelling. */
    public function application(): array
    {
        /** @var array<string, string|null> $data */
        $data = $this->validated();
        $country = $this->country();
        $identity = IdentityFormat::for($country);

        foreach (['student_phone', 'guardian_phone'] as $field) {
            $data[$field] = isset($data[$field]) ? PhoneNumber::normalise($data[$field], $country) : null;
        }

        foreach (['student_identity', 'guardian_identity'] as $field) {
            $data[$field] = isset($data[$field]) ? $identity->normalise($data[$field]) : null;
        }

        foreach (['student_email', 'guardian_email'] as $field) {
            $data[$field] = isset($data[$field]) ? Str::lower($data[$field]) : null;
        }

        return $data;
    }

    private function phoneRule(): Closure
    {
        return function (string $attribute, string $value, Closure $fail): void {
            if (PhoneNumber::normalise($value, $this->country()) === null) {
                $fail('Enter a complete phone number.');
            }
        };
    }

    private function identityRule(): Closure
    {
        return function (string $attribute, string $value, Closure $fail): void {
            $format = IdentityFormat::for($this->country());

            if ($format->normalise($value) === null) {
                $fail("Check this number. It should have {$format->hint}");
            }
        };
    }

    private function country(): string
    {
        return app(SchoolSettings::class)->country();
    }
}
