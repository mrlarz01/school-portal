<?php

namespace App\Console\Commands;

use App\Models\Branch;
use App\Models\Setting;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

#[Signature('app:release {--example-content : Add the synthetic example school if the site is empty}')]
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

            if ($this->option('example-content') && Setting::query()->doesntExist() && Branch::query()->doesntExist()) {
                return $this->call('db:seed', ['--force' => true]);
            }

            return self::SUCCESS;
        } finally {
            DB::select('select pg_advisory_unlock(?)', [self::LOCK]);
        }
    }
}
