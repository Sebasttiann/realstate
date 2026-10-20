<?php

namespace App\Http\Resources;

use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Representación completa de una propiedad para el panel administrativo.
 *
 * @mixin Property
 */
class PropertyResource extends JsonResource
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
            'address' => $this->address,
            'reference' => $this->reference,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'show_exact_address' => $this->show_exact_address,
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
            'publication_status' => $this->publication_status->value,
            'publication_label' => $this->publication_status->label(),
            'published_at' => $this->published_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'cover_url' => $this->whenLoaded('coverImage', fn () => $this->coverImage?->url),
            'images' => $this->whenLoaded('images', fn () => $this->images->map(fn ($image): array => [
                'id' => $image->id,
                'url' => $image->url,
                'alt_text' => $image->alt_text,
                'position' => $image->position,
                'is_cover' => $image->is_cover,
            ])->values()->all()),
            'amenity_ids' => $this->whenLoaded('amenities', fn () => $this->amenities->pluck('id')->all()),
            'owner_id' => $this->owner_id,
            'owner_name' => $this->whenLoaded('owner', fn () => $this->owner?->name),
            'inquiries_count' => $this->whenCounted('inquiries'),
            'images_count' => $this->whenCounted('images'),
        ];
    }
}
