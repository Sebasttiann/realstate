<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->string('type', 20);
            $table->string('status', 20)->default('active');

            $table->string('name');
            $table->string('company_name')->nullable();
            $table->string('document_type', 20)->nullable();
            $table->string('document_number', 30)->nullable();

            $table->string('email')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('secondary_phone', 30)->nullable();
            $table->string('address')->nullable();
            $table->string('district', 80)->nullable();

            $table->string('specialty', 100)->nullable();
            $table->string('source', 100)->nullable();
            $table->text('notes')->nullable();

            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['type', 'status']);
            $table->index('name');
            $table->index('email');
            $table->index('phone');
            $table->index('document_number');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contacts');
    }
};
