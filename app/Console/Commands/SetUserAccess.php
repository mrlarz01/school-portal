<?php

namespace App\Console\Commands;

use App\Enums\Permission;
use App\Models\Branch;
use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('user:access {email} {--permission=* : Such as admissions.view} {--branch=* : The full name of a branch}')]
#[Description('Set exactly what an account may do, and in which branches. Without options it removes all access')]
class SetUserAccess extends Command
{
    public function handle(): int
    {
        $user = User::findForLogin((string) $this->argument('email'));

        if ($user === null) {
            $this->error('No account uses that email.');

            return self::FAILURE;
        }

        $permissions = [];

        foreach ((array) $this->option('permission') as $name) {
            $permission = Permission::tryFrom((string) $name);

            if ($permission === null) {
                $this->error("There is no permission called \"{$name}\". Choose from: ".implode(', ', array_column(Permission::cases(), 'value')));

                return self::FAILURE;
            }

            $permissions[] = $permission;
        }

        $branches = [];

        foreach ((array) $this->option('branch') as $name) {
            $branch = Branch::query()->firstWhere('name', $name);

            if ($branch === null) {
                $this->error("There is no branch called \"{$name}\".");

                return self::FAILURE;
            }

            $branches[] = $branch->id;
        }

        $user->grant($permissions, $branches);
        $this->info($permissions === [] && $branches === [] ? 'All access removed.' : 'Access saved.');

        return self::SUCCESS;
    }
}
