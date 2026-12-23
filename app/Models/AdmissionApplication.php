<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use App\Models\Concerns\BelongsToClass;
use Database\Factories\AdmissionApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * A request for a place. It is not a student yet: staff create that record
 * only after accepting the application (ADR-007, ADR-015).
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
    use BelongsToClass, HasFactory;

    protected $attributes = ['status' => 'pending'];

    protected static function booted(): void
    {
        // Random, so a reference does not reveal how many people applied.
        static::creating(fn (self $application) => $application->reference ??= 'ADM-'.Str::upper(Str::random(8)));
    }

    /** @return HasMany<AdmissionDecision, $this> */
    public function decisions(): HasMany
    {
        return $this->hasMany(AdmissionDecision::class)->latest('id');
    }

    /** @return HasOne<Student, $this> */
    public function student(): HasOne
    {
        return $this->hasOne(Student::class);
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
