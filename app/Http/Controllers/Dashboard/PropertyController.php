<?php

namespace App\Http\Controllers\Dashboard;

use App\Actions\Properties\SaveProperty;
use App\Enums\CommercialStatus;
use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Enums\Currency;
use App\Enums\OperationType;
use App\Enums\PropertyType;
use App\Enums\PublicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\StorePropertyRequest;
use App\Http\Requests\Dashboard\UpdatePropertyRequest;
use App\Http\Resources\PropertyResource;
use App\Models\Amenity;
use App\Models\Contact;
use App\Models\Inquiry;
use App\Models\Property;
use App\Support\EnumOptions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PropertyController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Property::class);

        $filters = $request->only(['q', 'operation', 'commercial', 'publication', 'view']);

        $properties = Property::query()
            ->with(['coverImage', 'owner'])
            ->withCount(['inquiries', 'images'])
            ->when($filters['q'] ?? null, function (Builder $query, string $term): void {
                $query->where(function (Builder $query) use ($term): void {
                    $like = '%'.$term.'%';
                    $query->where('title', 'like', $like)
                        ->orWhere('code', 'like', $like)
                        ->orWhere('district', 'like', $like);
                });
            })
            ->when($filters['operation'] ?? null, fn (Builder $query, string $value) => $query->where('operation_type', $value))
            ->when($filters['commercial'] ?? null, fn (Builder $query, string $value) => $query->where('commercial_status', $value))
            ->when($filters['publication'] ?? null, fn (Builder $query, string $value) => $query->where('publication_status', $value))
            ->latest('id')
            ->paginate(($filters['view'] ?? null) === 'grid' ? 12 : 10)
            ->withQueryString()
            ->through(fn (Property $property): array => PropertyResource::make($property)->resolve());

        return Inertia::render('dashboard/properties/index', [
            'properties' => $properties,
            'filters' => (object) $filters,
            'options' => $this->options(),
            'summary' => [
                'total' => Property::query()->count(),
                'published' => Property::query()->where('publication_status', PublicationStatus::Published)->count(),
                'draft' => Property::query()->where('publication_status', PublicationStatus::Draft)->count(),
            ],
        ]);
    }

    public function show(Property $property): Response
    {
        $this->authorize('view', $property);

        $property->load(['images', 'coverImage', 'amenities', 'owner', 'updater:id,name'])
            ->loadCount('inquiries');

        $recentInquiries = $property->inquiries()
            ->with('assignee:id,name')
            ->latest('id')
            ->limit(4)
            ->get()
            ->map(fn (Inquiry $inquiry): array => [
                'id' => $inquiry->id,
                'name' => $inquiry->name,
                'created_at' => $inquiry->created_at?->toIso8601String(),
                'status' => $inquiry->status->value,
                'status_label' => $inquiry->status->label(),
                'assignee' => $inquiry->assignee?->name,
            ])
            ->all();

        return Inertia::render('dashboard/properties/show', [
            'property' => [
                ...PropertyResource::make($property)->resolve(),
                'public_url' => route('properties.show', $property->slug),
                'updated_at' => $property->updated_at?->toIso8601String(),
                'updated_by_name' => $property->updater?->name,
                'amenities' => $property->amenities->map(fn (Amenity $amenity): array => [
                    'id' => $amenity->id,
                    'name' => $amenity->name,
                ])->values()->all(),
                'owner' => $property->owner === null ? null : [
                    'id' => $property->owner->id,
                    'name' => $property->owner->name,
                    'phone' => $property->owner->phone,
                    'email' => $property->owner->email,
                    'is_deleted' => $property->owner->trashed(),
                ],
            ],
            'recentInquiries' => $recentInquiries,
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Property::class);

        return Inertia::render('dashboard/properties/create', [
            'options' => $this->options(),
            'amenities' => Amenity::query()->orderBy('name')->get(['id', 'name']),
            'owners' => $this->owners(),
        ]);
    }

    public function store(StorePropertyRequest $request, SaveProperty $saveProperty): RedirectResponse
    {
        $property = $saveProperty->handle(
            null,
            $request->safe()->except('images'),
            $request->user(),
            $request->file('images', []),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Propiedad creada correctamente.']);

        return to_route('dashboard.properties.edit', $property);
    }

    public function edit(Property $property): Response
    {
        $this->authorize('update', $property);

        $property->load(['images', 'coverImage', 'amenities', 'owner']);

        return Inertia::render('dashboard/properties/edit', [
            'property' => PropertyResource::make($property)->resolve(),
            'options' => $this->options(),
            'amenities' => Amenity::query()->orderBy('name')->get(['id', 'name']),
            'owners' => $this->owners($property->owner_id),
        ]);
    }

    public function update(UpdatePropertyRequest $request, Property $property, SaveProperty $saveProperty): RedirectResponse
    {
        $saveProperty->handle($property, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Propiedad actualizada correctamente.']);

        return to_route('dashboard.properties.edit', $property);
    }

    /**
     * Publica o despublica la propiedad.
     */
    public function publish(Request $request, Property $property): RedirectResponse
    {
        $this->authorize('publish', $property);

        if (! $property->isPublished()) {
            if (! $property->images()->exists()) {
                Inertia::flash('toast', ['type' => 'error', 'message' => 'Sube al menos una fotografía para publicar la propiedad.']);

                return back();
            }

            $property->update([
                'publication_status' => PublicationStatus::Published,
                'published_at' => $property->published_at ?? now(),
                'updated_by' => $request->user()->id,
            ]);

            Inertia::flash('toast', ['type' => 'success', 'message' => 'Propiedad publicada.']);
        } else {
            $property->update([
                'publication_status' => PublicationStatus::Draft,
                'published_at' => null,
                'updated_by' => $request->user()->id,
            ]);

            Inertia::flash('toast', ['type' => 'success', 'message' => 'Propiedad despublicada.']);
        }

        return back();
    }

    public function destroy(Property $property): RedirectResponse
    {
        $this->authorize('delete', $property);

        $property->update(['publication_status' => PublicationStatus::Draft, 'published_at' => null]);
        $property->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Propiedad eliminada.']);

        return to_route('dashboard.properties.index');
    }

    /**
     * Propietarios activos del directorio, más el actual aunque esté inactivo.
     *
     * @return array<int, array{id: int, name: string}>
     */
    private function owners(?int $currentOwnerId = null): array
    {
        return Contact::query()
            ->where('type', ContactType::Owner)
            ->where(function (Builder $query) use ($currentOwnerId): void {
                $query->where('status', ContactStatus::Active)
                    ->when($currentOwnerId, fn (Builder $query, int $id) => $query->orWhere('id', $id));
            })
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Contact $contact): array => ['id' => $contact->id, 'name' => $contact->name])
            ->values()
            ->all();
    }

    /**
     * @return array<string, list<array{value: string, label: string}>>
     */
    private function options(): array
    {
        return [
            'operation_types' => EnumOptions::from(OperationType::class),
            'property_types' => EnumOptions::from(PropertyType::class),
            'currencies' => EnumOptions::from(Currency::class),
            'commercial_statuses' => EnumOptions::from(CommercialStatus::class),
            'publication_statuses' => EnumOptions::from(PublicationStatus::class),
        ];
    }
}
