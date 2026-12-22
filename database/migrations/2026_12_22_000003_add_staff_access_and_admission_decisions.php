<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Forward-only: undoing it would destroy the record of who decided what. */
return new class extends Migration
{
    public function up(): void
    {
        // Nobody has access until it is given, and every branch is named: there is no "all".
        Schema::table('users', function (Blueprint $table) {
            $table->jsonb('permissions')->default('[]');
        });

        Schema::create('branch_user', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->index()->constrained()->cascadeOnDelete();
            $table->primary(['user_id', 'branch_id']);
        });

        Schema::create('admission_decisions', function (Blueprint $table) {
            $table->id();
            // A family may ask for its application to be deleted. Nothing about it may stay behind.
            $table->foreignId('admission_application_id')->index()->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->index()->constrained()->restrictOnDelete();
            $table->string('status', 20);
            $table->timestamp('created_at');
        });
    }
};
