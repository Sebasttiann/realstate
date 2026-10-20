<?php

namespace Database\Factories;

use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Enums\DocumentType;
use App\Models\Contact;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Contact>
 */
class ContactFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'type' => fake()->randomElement(ContactType::cases()),
            'status' => ContactStatus::Active,
            'name' => fake()->name(),
            'company_name' => null,
            'document_type' => DocumentType::Dni,
            'document_number' => fake()->numerify('########'),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->numerify('9########'),
            'secondary_phone' => null,
            'address' => fake()->streetAddress(),
            'district' => fake()->randomElement(['Miraflores', 'San Isidro', 'Surco', 'Barranco', 'La Molina']),
            'specialty' => null,
            'source' => null,
            'notes' => null,
        ];
    }

    public function ofType(ContactType $type): static
    {
        return $this->state(fn (array $attributes) => ['type' => $type]);
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => ['status' => ContactStatus::Inactive]);
    }

    public function supplier(string $specialty = 'Notaría'): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => ContactType::Supplier,
            'company_name' => fake()->company(),
            'document_type' => DocumentType::Ruc,
            'document_number' => fake()->numerify('20#########'),
            'specialty' => $specialty,
        ]);
    }
}
