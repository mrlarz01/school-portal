<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

#[Signature('user:create {name} {email}')]
#[Description('Create an account and print a one-time link for setting its password')]
class CreateUser extends Command
{
    public function handle(): int
    {
        $input = ['name' => $this->argument('name'), 'email' => Str::lower((string) $this->argument('email'))];
        $validator = Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users'],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = User::query()->create([...$input, 'password' => Str::password(40)]);
        $link = route('password.reset', ['token' => Password::createToken($user), 'email' => $user->email]);

        $this->info('Account created. Set its password here within one hour:');
        $this->line($link);

        return self::SUCCESS;
    }
}
