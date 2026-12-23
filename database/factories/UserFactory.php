<?php

namespace Database\Factories;

use App\Enums\Permission;
use App\Models\Branch;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    /** Someone who may read applications, and decide on them unless told otherwise. */
    public function admissionsStaff(Branch $branch, bool $decides = true): static
    {
        return $this->afterCreating(fn (User $user) => $user->grant(
            $decides ? [Permission::ViewAdmissions, Permission::DecideAdmissions] : [Permission::ViewAdmissions],
            [$branch->id],
        ));
    }

    /** Someone who may do everything in the given branches. */
    public function manager(Branch ...$branches): static
    {
        return $this->afterCreating(fn (User $user) => $user->grant(
            Permission::cases(),
            array_map(fn (Branch $branch) => $branch->id, array_values($branches)),
        ));
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
