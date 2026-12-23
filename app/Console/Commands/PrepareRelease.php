<?php

namespace App\Console\Commands;

use App\Enums\Permission;
use App\Models\Branch;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

#[Signature('app:release {--example-content : Add the synthetic example school, or what it lacks, unless the site is a real school}')]
#[Description('Bring the database up to date before a new version takes traffic')]
class PrepareRelease extends Command
{
    /** Any fixed number, as long as nothing else in the database uses it. */
    private const LOCK = 7_301_001;

    public function handle(): int
    {
        // Several copies of the app can start together; only one may migrate at a time.
        DB::select('select pg_advisory_lock(?)', [self::LOCK]);

        try {
            if ($this->call('migrate', ['--force' => true]) !== self::SUCCESS) {
                return self::FAILURE;
            }

            if ($this->option('example-content') && ($this->isEmpty() || $this->isExample())) {
                if ($this->call('db:seed', ['--force' => true]) !== self::SUCCESS) {
                    return self::FAILURE;
                }
            }

            $this->addFirstStaff();

            return self::SUCCESS;
        } finally {
            DB::select('select pg_advisory_unlock(?)', [self::LOCK]);
        }
    }

    /** See config/staff.php. A mistake there must not keep the public site down. */
    private function addFirstStaff(): void
    {
        $input = ['email' => config('staff.first_email'), 'password' => config('staff.first_password')];

        if (array_filter($input) === [] || User::query()->whereJsonContains('permissions', Permission::ManageStaff->value)->exists()) {
            return;
        }

        $user = is_string($input['email']) ? User::findForLogin($input['email']) : null;

        if ($user !== null) {
            $this->giveFullAccess($user);
            $this->info('The account in FIRST_STAFF_EMAIL can now manage staff. Its password has not changed.');

            return;
        }

        $validator = Validator::make($input, [
            'email' => ['required', 'string', 'email', 'max:255'],
            'password' => ['required', 'string', Password::min(10)->max(72)],
        ]);

        if ($validator->fails()) {
            // Never the values: this ends up in the host's log.
            $this->warn('The first staff account was not made. Check FIRST_STAFF_EMAIL, and that FIRST_STAFF_PASSWORD has 10 to 72 characters.');

            return;
        }

        $user = User::query()->create([...$input, 'name' => 'School office']);
        $this->giveFullAccess($user);
        $this->info('The first staff account was made.');
    }

    private function giveFullAccess(User $user): void
    {
        $user->grant(Permission::cases(), array_values(Branch::query()->pluck('id')->all()));
    }

    private function isEmpty(): bool
    {
        return Setting::query()->doesntExist() && Branch::query()->doesntExist();
    }

    /** Only a saved name counts: a real school that has not entered one yet also shows this name. */
    private function isExample(): bool
    {
        return Setting::query()->find('school_name')?->value === 'Example School';
    }
}
