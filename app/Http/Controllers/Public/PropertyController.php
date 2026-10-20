<?php

namespace App\Http\Controllers\Public;

use App\Enums\OperationType;
use App\Enums\PropertyType;
use App\Http\Controllers\Controller;
use App\Http\Resources\PublicPropertyResource;
use App\Models\Property;
use App\Services\Seo;
use App\Support\EnumOptions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PropertyController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'operation' => ['nullable', 'in:'.implode(',', array_column(OperationType::cases(), 'value'))],
            'type' => ['nullable', 'in:'.implode(',', array_column(PropertyType::cases(), 'value'))],
            'district' => ['nullable', 'string', 'max:80'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'bedrooms' => ['nullable', 'integer', 'min:0', 'max:20'],
            'bathrooms' => ['nullable', 'integer', 'min:0', 'max:20'],
        ]);

        $properties = Property::query()
            ->published()
            ->with('coverImage')
            ->when($filters['operation'] ?? null, fn (Builder $query, string $value) => $query->where('operation_type', $value))
            ->when($filters['type'] ?? null, fn (Builder $query, string $value) => $query->where('property_type', $value))
            ->when($filters['district'] ?? null, fn (Builder $query, string $value) => $query->where('district', $value))
            ->when($filters['min_price'] ?? null, fn (Builder $query, string $value) => $query->where('price', '>=', $value))
            ->when($filters['max_price'] ?? null, fn (Builder $query, string $value) => $query->where('price', '<=', $value))
            ->when($filters['bedrooms'] ?? null, fn (Builder $query, string $value) => $query->where('bedrooms', '>=', $value))
            ->when($filters['bathrooms'] ?? null, fn (Builder $query, string $value) => $query->where('bathrooms', '>=', $value))
            ->latest('published_at')
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Property $property): array => PublicPropertyResource::make($property)->resolve());

        $operation = isset($filters['operation']) ? OperationType::from($filters['operation']) : null;
        $heading = match ($operation) {
            OperationType::Sale => 'Propiedades en venta',
            OperationType::Rent => 'Propiedades en alquiler',
            default => 'Propiedades en venta y alquiler',
        };

        Seo::share($heading, 'Explora nuestro catálogo de propiedades disponibles y filtra por tipo, distrito y precio.');

        return Inertia::render('public/properties/index', [
            'properties' => $properties,
            'filters' => (object) $filters,
            'heading' => $heading,
            'districts' => Property::query()->published()->distinct()->orderBy('district')->pluck('district'),
            'operations' => EnumOptions::from(OperationType::class),
            'propertyTypes' => EnumOptions::from(PropertyType::class),
        ]);
    }

    public function show(string $slug): Response
    {
        $property = Property::query()
            ->published()
            ->with(['images', 'coverImage', 'amenities'])
            ->where('slug', $slug)
            ->firstOrFail();

        $resource = PublicPropertyResource::make($property)->resolve();

        Seo::share(
            $property->title,
            $property->short_description ?: $property->description,
            $property->coverImage?->url,
            route('properties.show', $property->slug),
            'article',
        );

        return Inertia::render('public/properties/show', [
            'property' => $resource,
        ]);
    }
}
