<?php

namespace App\Models;

use App\Notifications\ResetPassword;
use App\Support\PhoneNumber;
use App\Support\SchoolSettings;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use InvalidArgumentException;

/**
 * @property string $email
 * @property string|null $phone
 */
#[Fillable(['name', 'email', 'phone', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /** Turns whatever a person types at login into the stored spelling. */
    public static function normaliseLogin(string $login): string
    {
        $login = trim($login);

        if (str_contains($login, '@')) {
            return mb_strtolower($login);
        }

        return PhoneNumber::normalise($login, app(SchoolSettings::class)->country()) ?? mb_strtolower($login);
    }

    public static function findForLogin(string $login): ?self
    {
        $login = self::normaliseLogin($login);

        return self::query()
            ->where(str_contains($login, '@') ? 'email' : 'phone', $login)
            ->first();
    }

    public function sendPasswordResetNotification(#[\SensitiveParameter] $token): void
    {
        $this->notify(new ResetPassword($token));
    }

    /** @return Attribute<string, string> */
    protected function email(): Attribute
    {
        return Attribute::set(fn (string $value) => mb_strtolower(trim($value)));
    }

    /** @return Attribute<string|null, string|null> */
    protected function phone(): Attribute
    {
        return Attribute::set(function (?string $value) {
            if ($value === null) {
                return null;
            }

            return PhoneNumber::normalise($value, app(SchoolSettings::class)->country())
                ?? throw new InvalidArgumentException('The phone number is not valid.');
        });
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
