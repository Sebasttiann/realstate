<?php

namespace App\Http\Controllers\Public;

use App\Enums\PropertyType;
use App\Http\Controllers\Controller;
use App\Http\Resources\PublicPropertyResource;
use App\Models\Property;
use App\Services\Seo;
use App\Support\EnumOptions;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        Seo::share(
            'Propiedades en venta y alquiler',
            'Encuentra departamentos, casas, terrenos y locales en venta y alquiler con TuHogar.',
            canonical: url('/'),
        );

        return Inertia::render('public/home', [
            'featured' => Property::query()
                ->published()
                ->with('coverImage')
                ->latest('published_at')
                ->limit(6)
                ->get()
                ->map(fn (Property $property): array => PublicPropertyResource::make($property)->resolve())
                ->all(),
            'propertyTypes' => EnumOptions::from(PropertyType::class),
        ]);
    }
}
