<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Forward-only: undoing it would destroy applications. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->unique(['id', 'branch_id']);
        });

        Schema::create('admission_applications', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 20)->unique();
            $table->uuid('submission_key')->unique();
            $table->string('status', 20)->default('pending')->index();
            $table->foreignId('branch_id')->index();
            $table->foreignId('class_id')->index();
            $table->string('student_name');
            $table->string('student_email')->nullable();
            $table->string('student_phone', 20)->nullable();
            $table->date('date_of_birth');
            $table->string('gender', 10);
            $table->text('student_identity')->nullable();
            $table->text('birth_record')->nullable();
            $table->string('recent_school')->nullable();
            $table->string('address', 500);
            $table->string('guardian_name');
            $table->string('guardian_email');
            $table->string('guardian_phone', 20);
            $table->text('guardian_identity')->nullable();
            $table->timestamps();

            // The class must belong to the branch, whoever writes the row.
            $table->foreign(['class_id', 'branch_id'])->references(['id', 'branch_id'])->on('classes')->restrictOnDelete();
        });
    }
};
