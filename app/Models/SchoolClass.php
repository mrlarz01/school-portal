<?php

namespace App\Models;

use Database\Factories\SchoolClassFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Named SchoolClass because "class" is a reserved word in PHP. */
#[Fillable(['name', 'sort_order'])]
class SchoolClass extends Model
{
    /** @use HasFactory<SchoolClassFactory> */
    use HasFactory;

    protected $table = 'classes';

    /**
     * Each class once, however many branches offer it.
     *
     * @param  array<int, int>|null  $branchIds  Every branch when left out.
     * @return list<string>
     */
    public static function names(?array $branchIds = null): array
    {
        return array_values(self::query()
            ->when($branchIds !== null, fn ($query) => $query->whereIn('branch_id', $branchIds ?? []))
            ->orderBy('sort_order')->orderBy('name')->pluck('name')->unique()->all());
    }

    /** @return BelongsTo<Branch, $this> */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }
}
