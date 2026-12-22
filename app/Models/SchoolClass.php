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

    /** @return list<string> Each class once, however many branches offer it. */
    public static function names(): array
    {
        return array_values(self::query()->orderBy('sort_order')->orderBy('name')->pluck('name')->unique()->all());
    }

    /** @return BelongsTo<Branch, $this> */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }
}
