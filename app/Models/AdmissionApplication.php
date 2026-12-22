<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use Database\Factories\AdmissionApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * A request for a place. It is not a user account: staff create one only
 * after approving the application (ADR-007).
 *
 * @property ApplicationStatus $status
 * @property Carbon $date_of_birth
 * @property Carbon $created_at
 */
#[Fillable([
    'submission_key', 'branch_id', 'class_id',
    'student_name', 'student_email', 'student_phone', 'date_of_birth', 'gender',
    'student_identity', 'birth_record', 'recent_school', 'address',
    'guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity',
])]
class AdmissionApplication extends Model
{
    /** @use HasFactory<AdmissionApplicationFactory> */
    use HasFactory;

    protected $attributes = ['status' => 'pending'];

    protected static function booted(): void
    {
        // Random, so a reference does not reveal how many people applied.
        static::creating(fn (self $application) => $application->reference ??= 'ADM-'.Str::upper(Str::random(8)));
    }

    /** @return BelongsTo<Branch, $this> */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /** @return BelongsTo<SchoolClass, $this> */
    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /** @return HasMany<AdmissionDecision, $this> */
    public function decisions(): HasMany
    {
        return $this->hasMany(AdmissionDecision::class)->latest('id');
    }

    /**
     * Only the branches this person works in. Every staff query starts here.
     *
     * @param  Builder<self>  $query
     */
    #[Scope]
    protected function visibleTo(Builder $query, User $user): void
    {
        $query->whereIn('branch_id', $user->branches()->select('branches.id'));
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'status' => ApplicationStatus::class,
            'date_of_birth' => 'date',
            'student_identity' => 'encrypted',
            'birth_record' => 'encrypted',
            'guardian_identity' => 'encrypted',
        ];
    }
}
