<?php

namespace App\Concerns;

use App\Enums\CommercialStatus;
use App\Enums\ContactType;
use App\Enums\Currency;
use App\Enums\OperationType;
use App\Enums\PropertyType;
use App\Enums\PublicationStatus;
use App\Models\Contact;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait PropertyRules
{
    /** @var list<string> */
    private const BOOLEAN_FIELDS = [
        'show_exact_address', 'has_elevator', 'is_furnished', 'pets_allowed',
    ];

    protected function prepareForValidation(): void
    {
        $booleans = [];

        foreach (self::BOOLEAN_FIELDS as $field) {
            $booleans[$field] = $this->boolean($field);
        }

        $this->merge($booleans);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function propertyRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'short_description' => ['nullable', 'string', 'max:300'],
            'description' => ['nullable', 'string', 'max:10000'],

            'operation_type' => ['required', Rule::enum(OperationType::class)],
            'property_type' => ['required', Rule::enum(PropertyType::class)],
            'currency' => ['required', Rule::enum(Currency::class)],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999999'],

            'country' => ['required', 'string', 'max:80'],
            'region' => ['nullable', 'string', 'max:80'],
            'province' => ['nullable', 'string', 'max:80'],
            'district' => ['required', 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:255'],
            'reference' => ['nullable', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'show_exact_address' => ['boolean'],

            'total_area' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'built_area' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'bedrooms' => ['nullable', 'integer', 'min:0', 'max:100'],
            'bathrooms' => ['nullable', 'integer', 'min:0', 'max:100'],
            'parking_spaces' => ['nullable', 'integer', 'min:0', 'max:100'],
            'floors' => ['nullable', 'integer', 'min:0', 'max:200'],
            'floor_number' => ['nullable', 'integer', 'min:0', 'max:200'],
            'age_years' => ['nullable', 'integer', 'min:0', 'max:300'],

            'has_elevator' => ['boolean'],
            'is_furnished' => ['boolean'],
            'pets_allowed' => ['boolean'],

            'commercial_status' => ['required', Rule::enum(CommercialStatus::class)],
            'publication_status' => ['required', Rule::enum(PublicationStatus::class)],

            'owner_id' => [
                'nullable',
                'integer',
                Rule::exists(Contact::class, 'id')
                    ->where('type', ContactType::Owner->value)
                    ->whereNull('deleted_at'),
            ],

            'amenities' => ['nullable', 'array'],
            'amenities.*' => ['integer', 'exists:amenities,id'],
        ];
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function imageRules(): array
    {
        return [
            'images' => ['nullable', 'array', 'max:20'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }
}
