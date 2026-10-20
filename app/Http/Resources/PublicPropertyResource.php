<?php

namespace App\Http\Resources;

use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Representación pública de una propiedad: no expone datos internos
 * y oculta la dirección exacta cuando así se configuró.
 *
 * @mixin Property
 */
class PublicPropertyResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'title' => $this->title,
            'slug' => $this->slug,
            'short_description' => $this->short_description,
            'description' => $this->description,
            'operation_type' => $this->operation_type->value,
            'operation_label' => $this->operation_type->label(),
            'property_type' => $this->property_type->value,
            'property_label' => $this->property_type->label(),
            'currency' => $this->currency->value,
            'currency_symbol' => $this->currency->symbol(),
            'price' => $this->price,
            'country' => $this->country,
            'region' => $this->region,
            'province' => $this->province,
            'district' => $this->district,
            'address' => $this->show_exact_address ? $this->address : null,
            'reference' => $this->show_exact_address ? $this->reference : null,
            'latitude' => $this->show_exact_address ? $this->latitude : null,
            'longitude' => $this->show_exact_address ? $this->longitude : null,
            'total_area' => $this->total_area,
            'built_area' => $this->built_area,
            'bedrooms' => $this->bedrooms,
            'bathrooms' => $this->bathrooms,
            'parking_spaces' => $this->parking_spaces,
            'floors' => $this->floors,
            'floor_number' => $this->floor_number,
            'age_years' => $this->age_years,
            'has_elevator' => $this->has_elevator,
            'is_furnished' => $this->is_furnished,
            'pets_allowed' => $this->pets_allowed,
            'commercial_status' => $this->commercial_status->value,
            'commercial_label' => $this->commercial_status->label(),
            'cover_url' => $this->whenLoaded('coverImage', fn () => $this->coverImage?->url),
            'images' => $this->whenLoaded('images', fn () => $this->images->map(fn ($image): array => [
                'id' => $image->id,
                'url' => $image->url,
                'alt_text' => $image->alt_text ?: $this->title,
                'is_cover' => $image->is_cover,
            ])->values()->all()),
            'amenities' => $this->whenLoaded('amenities', fn () => $this->amenities->map(fn ($amenity): array => [
                'id' => $amenity->id,
                'name' => $amenity->name,
                'icon' => $amenity->icon,
            ])->values()->all()),
        ];
    }
}
