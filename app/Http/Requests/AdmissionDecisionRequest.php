<?php

namespace App\Http\Requests;

use App\Enums\ApplicationStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AdmissionDecisionRequest extends FormRequest
{
    /** @return array<string, array<int, ValidationRule|string|object>> */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(ApplicationStatus::class)],
            // What the person saw when deciding, to notice a colleague's change.
            'from' => ['required', Rule::enum(ApplicationStatus::class)],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['*' => 'That decision could not be read. Reload the page and try again.'];
    }

    public function status(): ApplicationStatus
    {
        return ApplicationStatus::from($this->validated('status'));
    }

    public function from(): ApplicationStatus
    {
        return ApplicationStatus::from($this->validated('from'));
    }
}
