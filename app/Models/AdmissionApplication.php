<?php

namespace App\Models;

use Database\Factories\AdmissionApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * A request for a place. It is not a user account: staff create one only
 * after approving the application (ADR-007).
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

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'student_identity' => 'encrypted',
            'birth_record' => 'encrypted',
            'guardian_identity' => 'encrypted',
        ];
    }
}
