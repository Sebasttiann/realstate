<?php

namespace App\Actions\Properties;

use App\Enums\PublicationStatus;
use App\Models\Property;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class SaveProperty
{
    public function __construct(private readonly StorePropertyImages $storeImages) {}

    /**
     * Crea o actualiza una propiedad con sus comodidades y (opcionalmente) fotografías nuevas.
     *
     * @param  array<string, mixed>  $data
     * @param  array<int, UploadedFile>  $images
     */
    public function handle(?Property $property, array $data, User $user, array $images = []): Property
    {
        /** @var list<int> $amenityIds */
        $amenityIds = $data['amenities'] ?? [];
        unset($data['amenities'], $data['images']);

        $isPublished = $data['publication_status'] === PublicationStatus::Published->value;
        $property ??= new Property;

        return DB::transaction(function () use ($property, $data, $user, $images, $amenityIds, $isPublished): Property {
            $property->fill($data);
            $property->published_at = $isPublished ? ($property->published_at ?? now()) : null;
            $property->updated_by = $user->id;

            if (! $property->exists) {
                $property->created_by = $user->id;
            }

            $property->save();
            $property->amenities()->sync($amenityIds);

            if ($images !== []) {
                $this->storeImages->handle($property, $images);
            }

            return $property;
        });
    }
}
