<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Forward-only: undoing it would destroy the record of who changed whose access. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('staff_changes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->index()->constrained()->restrictOnDelete();
            $table->foreignId('changed_by')->index()->constrained('users')->restrictOnDelete();
            $table->string('action', 20);
            $table->timestamp('created_at');
        });
    }
};
