<?php

namespace App\Models;

use App\Models\Concerns\BelongsToClass;
use Database\Factories\StudentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * A child at the school. The details are a copy: the application stays as the family sent it.
 * It is not a user account.
 *
 * @property string $number
 * @property Carbon $date_of_birth
 * @property Carbon $created_at
 */
#[Fillable([
    'admission_application_id', 'branch_id', 'class_id', 'created_by',
    'name', 'email', 'phone', 'date_of_birth', 'gender',
    'identity', 'birth_record', 'recent_school', 'address',
    'guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity',
])]
class Student extends Model
{
    /** @use HasFactory<StudentFactory> */
    use BelongsToClass, HasFactory;

    protected static function booted(): void
    {
        // Random, so a number does not reveal how many students there are.
        static::creating(fn (self $student) => $student->number ??= 'STU-'.Str::upper(Str::random(8)));
    }

    /** Copies what the family sent. Nothing comes from the person who presses the button. */
    public static function createFrom(AdmissionApplication $application, User $by): self
    {
        return self::query()->create([
            ...$application->only([
                'branch_id', 'class_id', 'date_of_birth', 'gender', 'birth_record', 'recent_school', 'address',
                'guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity',
            ]),
            'admission_application_id' => $application->id,
            'name' => $application->student_name,
            'email' => $application->student_email,
            'phone' => $application->student_phone,
            'identity' => $application->student_identity,
            'created_by' => $by->id,
        ]);
    }

    /** @return BelongsTo<AdmissionApplication, $this> */
    public function application(): BelongsTo
    {
        return $this->belongsTo(AdmissionApplication::class, 'admission_application_id');
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'identity' => 'encrypted',
            'birth_record' => 'encrypted',
            'guardian_identity' => 'encrypted',
        ];
    }
}
