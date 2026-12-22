<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Support\SchoolSettings;
use Illuminate\Database\Seeder;

/** Synthetic example data. Safe to run more than once. */
class DatabaseSeeder extends Seeder
{
    private const BRANCHES = [
        'Main Branch' => ['Nursery', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'],
        'Lakeside Branch' => ['Nursery', 'Grade 1', 'Grade 2', 'Grade 3'],
    ];

    public function run(SchoolSettings $settings): void
    {
        $settings->set('school_name', 'Example School');
        $settings->set('tagline', 'School portal');
        $settings->set('contact_email', 'office@example.com');

        foreach (self::BRANCHES as $name => $classes) {
            $branch = Branch::query()->firstOrCreate(['name' => $name]);

            foreach ($classes as $order => $class) {
                $branch->classes()->firstOrCreate(['name' => $class], ['sort_order' => $order]);
            }
        }
    }
}
