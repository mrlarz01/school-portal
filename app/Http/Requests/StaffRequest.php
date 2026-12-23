<?php

namespace App\Http\Requests;

use App\Enums\Permission;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/** Adds a person, or changes the access of the one in the address. */
class StaffRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower(trim($this->input('email')))]);
        }
    }

    /** @return array<string, array<int, ValidationRule|string|object>> */
    public function rules(): array
    {
        /** @var User $manager */
        $manager = $this->user();
        $adding = $this->route('person') === null;

        return [
            ...($adding ? [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            ] : [
                // The newest change on the page, to notice a colleague's later one.
                'seen' => ['required', 'integer'],
            ]),
            // Nothing ticked is how access is taken away, so it is only wrong for someone new.
            'permissions' => [$adding ? 'required' : 'present', 'array'],
            'permissions.*' => ['string', Rule::in($manager->permissions)],
            'branches' => ['required', 'array'],
            'branches.*' => ['integer', Rule::in($manager->branchIds())],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'name.required' => 'Enter their full name.',
            'email.required' => 'Enter their email.',
            'email.email' => 'Enter an email such as name@example.com.',
            'email.unique' => 'An account already uses this email.',
            'permissions.required' => 'Choose at least one thing they can do.',
            'branches.required' => 'Choose at least one branch.',
            'seen.*' => 'Reload the page and try again.',
            'permissions.*.*' => 'You can only give access that you have yourself.',
            'branches.*.*' => 'You can only choose from your own branches.',
        ];
    }

    /** @return list<Permission> */
    public function permissions(): array
    {
        $chosen = array_map(Permission::from(...), $this->validated('permissions'));

        // Nobody can decide on an application they cannot see.
        if (in_array(Permission::DecideAdmissions, $chosen, true)) {
            $chosen[] = Permission::ViewAdmissions;
        }

        return array_values(array_filter(Permission::cases(), fn (Permission $permission) => in_array($permission, $chosen, true)));
    }

    /** @return list<int> */
    public function branchIds(): array
    {
        return array_values(array_unique(array_map(intval(...), $this->validated('branches'))));
    }
}
