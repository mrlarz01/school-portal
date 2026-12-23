<?php

namespace App\Models;

use App\Enums\Permission;
use App\Notifications\ResetPassword;
use App\Support\PhoneNumber;
use App\Support\SchoolSettings;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use InvalidArgumentException;

/**
 * @property string $email
 * @property string|null $phone
 * @property list<string> $permissions
 */
#[Fillable(['name', 'email', 'phone', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /** Not fillable: only grant() changes it. */
    protected $attributes = ['permissions' => '[]'];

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

    /** @return BelongsToMany<Branch, $this> */
    public function branches(): BelongsToMany
    {
        return $this->belongsToMany(Branch::class);
    }

    public function hasPermission(Permission $permission): bool
    {
        return in_array($permission->value, $this->permissions, true);
    }

    /** @return HasMany<StaffChange, $this> */
    public function staffChanges(): HasMany
    {
        return $this->hasMany(StaffChange::class)->latest()->latest('id');
    }

    /** @return list<int> */
    public function branchIds(): array
    {
        return array_values($this->branches()->pluck('branches.id')->all());
    }

    /**
     * Whether this account has all of the given access itself. Nobody may hand out more.
     *
     * @param  list<string>  $permissions
     * @param  list<int>  $branchIds
     */
    public function holds(array $permissions, array $branchIds): bool
    {
        return array_diff($permissions, $this->permissions) === []
            && array_diff($branchIds, $this->branchIds()) === [];
    }

    /**
     * Whether this account may change the other one, or make a link that sets its password.
     * The other's access must fit inside this one's, or that link would be a way to gain access.
     */
    public function mayManage(self $other): bool
    {
        return $this->hasPermission(Permission::ManageStaff)
            && ! $this->is($other)
            && $this->holds($other->permissions, $other->branchIds());
    }

    /** A link that sets the password of this account. It works once, and replaces any earlier link. */
    public function makePasswordLink(): string
    {
        return route('password.reset', ['token' => Password::createToken($this), 'email' => $this->email]);
    }

    /**
     * Replaces everything this account could do before.
     *
     * @param  list<Permission>  $permissions
     * @param  list<int>  $branchIds
     */
    public function grant(array $permissions, array $branchIds): void
    {
        DB::transaction(function () use ($permissions, $branchIds) {
            $this->permissions = array_column($permissions, 'value');
            $this->save();
            $this->branches()->sync($branchIds);
        });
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
            'permissions' => 'array',
        ];
    }
}
