<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Forward-only: undoing it would destroy student records. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('number', 20)->unique();
            // One record per application. It has to go before its application can be deleted.
            $table->foreignId('admission_application_id')->unique()->constrained()->restrictOnDelete();
            $table->foreignId('branch_id');
            $table->foreignId('class_id')->index();
            $table->string('name');
            $table->string('email')->nullable();
            $table->string('phone', 20)->nullable();
            $table->date('date_of_birth');
            $table->string('gender', 10);
            $table->text('identity')->nullable();
            $table->text('birth_record')->nullable();
            $table->string('recent_school')->nullable();
            $table->string('address', 500);
            $table->string('guardian_name');
            $table->string('guardian_email');
            $table->string('guardian_phone', 20);
            $table->text('guardian_identity')->nullable();
            $table->foreignId('created_by')->index()->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->index(['branch_id', 'name']);
            // The class must belong to the branch, whoever writes the row.
            $table->foreign(['class_id', 'branch_id'])->references(['id', 'branch_id'])->on('classes')->restrictOnDelete();
        });

        $this->extendFullAccess();
    }

    /**
     * Accounts that could do everything keep doing so. Without this nobody could
     * hand out the new permissions, because nobody may give what they do not have.
     */
    public function extendFullAccess(): void
    {
        DB::update(<<<'SQL'
            update users set permissions = permissions || '["students.view", "students.edit"]'::jsonb
            where permissions @> '["admissions.view", "admissions.decide", "staff.manage"]'::jsonb
              and not permissions @> '["students.view"]'::jsonb
            SQL);
    }
};
