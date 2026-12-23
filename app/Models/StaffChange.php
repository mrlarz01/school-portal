<?php

namespace App\Models;

use App\Enums\StaffAction;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One change to someone's account by a colleague. Rows are added, never changed.
 *
 * @property StaffAction $action
 * @property Carbon $created_at
 */
#[Fillable(['changed_by', 'action'])]
class StaffChange extends Model
{
    public const UPDATED_AT = null;

    /** @return BelongsTo<User, $this> */
    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['action' => StaffAction::class];
    }
}
