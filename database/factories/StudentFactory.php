<?php

namespace Database\Factories;

use App\Models\AdmissionApplication;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Student> */
class StudentFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'class_id' => SchoolClass::factory(),
            'branch_id' => fn (array $attributes) => SchoolClass::query()->whereKey($attributes['class_id'])->value('branch_id'),
            'admission_application_id' => fn (array $attributes) => AdmissionApplication::factory()->accepted()->state(['class_id' => $attributes['class_id']]),
            'name' => fake()->name(),
            'date_of_birth' => fake()->dateTimeBetween('-15 years', '-3 years')->format('Y-m-d'),
            'gender' => fake()->randomElement(['male', 'female']),
            'address' => fake()->address(),
            'guardian_name' => fake()->name(),
            'guardian_email' => fake()->safeEmail(),
            'guardian_phone' => '+2348031234567',
            'created_by' => User::factory(),
        ];
    }
}
