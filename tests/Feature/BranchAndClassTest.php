<?php

use App\Models\Branch;
use App\Models\SchoolClass;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\QueryException;

it('lets two branches use the same class name', function () {
    $first = SchoolClass::factory()->for(Branch::factory())->create(['name' => 'Grade 1']);
    $second = SchoolClass::factory()->for(Branch::factory())->create(['name' => 'Grade 1']);

    expect($first->branch_id)->not->toBe($second->branch_id);
});

it('refuses a duplicate class name inside one branch', function () {
    $branch = Branch::factory()->create();
    SchoolClass::factory()->for($branch)->create(['name' => 'Grade 1']);
    SchoolClass::factory()->for($branch)->create(['name' => 'Grade 1']);
})->throws(QueryException::class);

it('refuses to delete a branch that still has classes', function () {
    $class = SchoolClass::factory()->create();
    $class->branch->delete();
})->throws(QueryException::class);

it('lists only the classes of the chosen branch, in order', function () {
    $branch = Branch::factory()->create();
    SchoolClass::factory()->for($branch)->create(['name' => 'Grade 2', 'sort_order' => 2]);
    SchoolClass::factory()->for($branch)->create(['name' => 'Grade 1', 'sort_order' => 1]);
    SchoolClass::factory()->create(['name' => 'Other branch class']);

    expect($branch->classes->pluck('name')->all())->toBe(['Grade 1', 'Grade 2']);
});

it('seeds the example school twice without duplicating it', function () {
    $this->seed(DatabaseSeeder::class);
    $counts = [Branch::count(), SchoolClass::count()];
    $this->seed(DatabaseSeeder::class);

    expect([Branch::count(), SchoolClass::count()])->toBe($counts)
        ->and($counts[0])->toBeGreaterThan(1);
});
