<?php

namespace App\Http\Controllers\Dashboard;

use App\Actions\Properties\StorePropertyImages;
use App\Enums\PublicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\ReorderPropertyImagesRequest;
use App\Http\Requests\Dashboard\StorePropertyImagesRequest;
use App\Http\Requests\Dashboard\UpdatePropertyImageRequest;
use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PropertyImageController extends Controller
{
    public function store(StorePropertyImagesRequest $request, Property $property, StorePropertyImages $storeImages): RedirectResponse
    {
        $storeImages->handle($property, $request->file('images', []));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fotografías subidas.']);

        return back();
    }

    /**
     * Actualiza el texto alternativo o define la fotografía como portada.
     */
    public function update(UpdatePropertyImageRequest $request, Property $property, PropertyImage $image): RedirectResponse
    {
        abort_unless($image->property_id === $property->id, 404);

        DB::transaction(function () use ($request, $property, $image): void {
            if ($request->has('alt_text')) {
                $image->alt_text = $request->input('alt_text');
            }

            if ($request->boolean('is_cover')) {
                $property->images()->update(['is_cover' => false]);
                $image->is_cover = true;
            }

            $image->save();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fotografía actualizada.']);

        return back();
    }

    public function reorder(ReorderPropertyImagesRequest $request, Property $property): RedirectResponse
    {
        /** @var list<int> $order */
        $order = $request->validated('order');
        $ownIds = $property->images()->pluck('id')->all();

        DB::transaction(function () use ($order, $ownIds): void {
            foreach (array_values(array_intersect($order, $ownIds)) as $position => $id) {
                PropertyImage::query()->whereKey($id)->update(['position' => $position + 1]);
            }
        });

        return back();
    }

    public function destroy(Property $property, PropertyImage $image): RedirectResponse
    {
        $this->authorize('update', $property);
        abort_unless($image->property_id === $property->id, 404);

        $wasCover = $image->is_cover;

        if (! str_starts_with($image->path, 'http')) {
            Storage::disk('public')->delete($image->path);
        }

        $image->delete();

        $next = $property->images()->first();

        if ($wasCover && $next !== null) {
            $next->update(['is_cover' => true]);
        }

        // Sin fotografías la propiedad no puede seguir publicada.
        if ($next === null && $property->isPublished()) {
            $property->update(['publication_status' => PublicationStatus::Draft, 'published_at' => null]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fotografía eliminada.']);

        return back();
    }
}
