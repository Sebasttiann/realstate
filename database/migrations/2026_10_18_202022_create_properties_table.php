<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('short_description', 300)->nullable();
            $table->text('description')->nullable();

            $table->string('operation_type', 20);
            $table->string('property_type', 30);

            $table->string('currency', 3)->default('USD');
            $table->decimal('price', 14, 2);

            $table->string('country', 80)->default('Perú');
            $table->string('region', 80)->nullable();
            $table->string('province', 80)->nullable();
            $table->string('district', 80);
            $table->string('address')->nullable();
            $table->string('reference')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->boolean('show_exact_address')->default(false);

            $table->decimal('total_area', 10, 2)->nullable();
            $table->decimal('built_area', 10, 2)->nullable();

            $table->unsignedSmallInteger('bedrooms')->nullable();
            $table->unsignedSmallInteger('bathrooms')->nullable();
            $table->unsignedSmallInteger('parking_spaces')->nullable();
            $table->unsignedSmallInteger('floors')->nullable();
            $table->unsignedSmallInteger('floor_number')->nullable();
            $table->unsignedSmallInteger('age_years')->nullable();

            $table->boolean('has_elevator')->default(false);
            $table->boolean('is_furnished')->default(false);
            $table->boolean('pets_allowed')->default(false);

            $table->string('commercial_status', 20)->default('available');
            $table->string('publication_status', 20)->default('draft');

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['publication_status', 'commercial_status']);
            $table->index('operation_type');
            $table->index('property_type');
            $table->index('district');
            $table->index('price');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
