<?php

namespace Database\Factories;

use App\Enums\CommercialStatus;
use App\Enums\Currency;
use App\Enums\OperationType;
use App\Enums\PropertyType;
use App\Enums\PublicationStatus;
use App\Models\Property;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Property>
 */
class PropertyFactory extends Factory
{
    /** @var list<string> */
    private const DISTRICTS = [
        'Miraflores', 'San Isidro', 'Surco', 'Barranco', 'La Molina',
        'San Borja', 'Jesús María', 'Magdalena', 'Lince', 'Chorrillos',
    ];

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = fake()->randomElement(PropertyType::cases());
        $operation = fake()->randomElement(OperationType::cases());
        $district = fake()->randomElement(self::DISTRICTS);
        $hasRooms = ! in_array($type, [PropertyType::Land, PropertyType::Warehouse], true);

        $title = sprintf(
            '%s en %s en %s',
            $type->label(),
            $operation === OperationType::Sale ? 'venta' : 'alquiler',
            $district,
        );

        return [
            'title' => $title.' '.fake()->unique()->numerify('###'),
            'short_description' => fake()->sentence(12),
            'description' => fake()->paragraphs(3, true),
            'operation_type' => $operation,
            'property_type' => $type,
            'currency' => fake()->randomElement(Currency::cases()),
            'price' => $operation === OperationType::Sale
                ? fake()->numberBetween(80, 900) * 1000
                : fake()->numberBetween(5, 40) * 100,
            'country' => 'Perú',
            'region' => 'Lima',
            'province' => 'Lima',
            'district' => $district,
            'address' => fake()->streetAddress(),
            'reference' => fake()->sentence(4),
            'latitude' => fake()->latitude(-12.2, -11.9),
            'longitude' => fake()->longitude(-77.1, -76.9),
            'show_exact_address' => fake()->boolean(30),
            'total_area' => fake()->numberBetween(60, 500),
            'built_area' => fake()->numberBetween(50, 400),
            'bedrooms' => $hasRooms ? fake()->numberBetween(1, 5) : null,
            'bathrooms' => $hasRooms ? fake()->numberBetween(1, 4) : null,
            'parking_spaces' => $hasRooms ? fake()->numberBetween(0, 3) : null,
            'floors' => fake()->numberBetween(1, 3),
            'floor_number' => fake()->numberBetween(1, 12),
            'age_years' => fake()->numberBetween(0, 30),
            'has_elevator' => fake()->boolean(),
            'is_furnished' => fake()->boolean(30),
            'pets_allowed' => fake()->boolean(60),
            'commercial_status' => CommercialStatus::Available,
            'publication_status' => PublicationStatus::Draft,
            'published_at' => null,
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'publication_status' => PublicationStatus::Published,
            'published_at' => now(),
        ]);
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'publication_status' => PublicationStatus::Draft,
            'published_at' => null,
        ]);
    }

    public function sale(): static
    {
        return $this->state(fn (array $attributes) => ['operation_type' => OperationType::Sale]);
    }

    public function rent(): static
    {
        return $this->state(fn (array $attributes) => ['operation_type' => OperationType::Rent]);
    }
}
