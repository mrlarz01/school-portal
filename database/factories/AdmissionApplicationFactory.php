<?php

namespace Database\Factories;

use App\Enums\ApplicationStatus;
use App\Models\AdmissionApplication;
use App\Models\SchoolClass;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AdmissionApplication> */
class AdmissionApplicationFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'submission_key' => fake()->uuid(),
            'class_id' => SchoolClass::factory(),
            'branch_id' => fn (array $attributes) => SchoolClass::query()->whereKey($attributes['class_id'])->value('branch_id'),
            'student_name' => fake()->name(),
            'date_of_birth' => fake()->dateTimeBetween('-15 years', '-3 years')->format('Y-m-d'),
            'gender' => fake()->randomElement(['male', 'female']),
            'address' => fake()->address(),
            'guardian_name' => fake()->name(),
            'guardian_email' => fake()->safeEmail(),
            'guardian_phone' => '+2348031234567',
        ];
    }

    public function accepted(): static
    {
        return $this->afterMaking(fn (AdmissionApplication $application) => $application->forceFill(['status' => ApplicationStatus::Accepted]));
    }
}
