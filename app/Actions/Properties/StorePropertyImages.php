<?php

namespace App\Actions\Properties;

use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class StorePropertyImages
{
    /**
     * Guarda las fotografías en el disco público y las agrega al final de la galería.
     * La primera fotografía de la propiedad pasa a ser la portada.
     *
     * @param  array<int, UploadedFile>  $files
     */
    public function handle(Property $property, array $files): void
    {
        $position = (int) $property->images()->max('position');
        $hasCover = $property->images()->where('is_cover', true)->exists();

        foreach ($files as $file) {
            $path = Storage::disk('public')->putFile("properties/{$property->id}", $file);

            if ($path === false) {
                continue;
            }

            PropertyImage::query()->create([
                'property_id' => $property->id,
                'path' => $path,
                'alt_text' => $property->title,
                'position' => ++$position,
                'is_cover' => ! $hasCover,
            ]);

            $hasCover = true;
        }
    }
}
