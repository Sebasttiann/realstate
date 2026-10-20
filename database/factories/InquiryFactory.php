<?php

namespace Database\Factories;

use App\Enums\InquiryStatus;
use App\Models\Inquiry;
use App\Models\Property;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Inquiry>
 */
class InquiryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'property_id' => Property::factory()->published(),
            'name' => fake()->name(),
            'phone' => fake()->numerify('9########'),
            'email' => fake()->safeEmail(),
            'message' => fake()->paragraph(),
            'status' => InquiryStatus::New,
            'assigned_to' => null,
            'source_url' => null,
            'ip_address' => fake()->ipv4(),
        ];
    }

    public function status(InquiryStatus $status): static
    {
        return $this->state(fn (array $attributes) => ['status' => $status]);
    }
}
