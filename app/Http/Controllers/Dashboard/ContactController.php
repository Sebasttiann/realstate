<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Enums\DocumentType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\SaveContactRequest;
use App\Models\Contact;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\User;
use App\Support\EnumOptions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Contact::class);

        $filters = $request->only(['q', 'type', 'status']);

        $contacts = Contact::query()
            ->with('assignee:id,name')
            ->withCount('properties')
            ->when($filters['q'] ?? null, function (Builder $query, string $term): void {
                $like = '%'.$term.'%';
                $query->where(function (Builder $query) use ($like): void {
                    $query->where('name', 'like', $like)
                        ->orWhere('company_name', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('phone', 'like', $like)
                        ->orWhere('document_number', 'like', $like);
                });
            })
            ->when($filters['type'] ?? null, fn (Builder $query, string $value) => $query->where('type', $value))
            ->when($filters['status'] ?? null, fn (Builder $query, string $value) => $query->where('status', $value))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Contact $contact): array => $this->present($contact));

        /** @var array<string, int> $countsByType */
        $countsByType = Contact::query()
            ->selectRaw('type, count(*) as total')
            ->groupBy('type')
            ->pluck('total', 'type')
            ->all();

        return Inertia::render('dashboard/contacts/index', [
            'contacts' => $contacts,
            'filters' => (object) $filters,
            'counts' => [
                'all' => array_sum($countsByType),
                ...array_map('intval', $countsByType),
            ],
            'inactive' => Contact::query()->where('status', ContactStatus::Inactive)->count(),
            'options' => $this->options(),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', Contact::class);

        return Inertia::render('dashboard/contacts/create', [
            'defaultType' => (ContactType::tryFrom((string) $request->query('type')) ?? ContactType::Client)->value,
            'options' => $this->options(),
            'staff' => $this->staff(),
        ]);
    }

    public function store(SaveContactRequest $request): RedirectResponse
    {
        $contact = new Contact($request->validated());
        $contact->created_by = $request->user()->id;
        $contact->updated_by = $request->user()->id;
        $contact->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Contacto agregado al directorio.']);

        return to_route('dashboard.contacts.index', ['type' => $contact->type->value]);
    }

    public function edit(Contact $contact): Response
    {
        $this->authorize('update', $contact);

        $contact->load([
            'assignee:id,name',
            'properties' => fn ($query) => $query->with('coverImage')->withCount(['inquiries', 'images'])->latest('id'),
            'inquiries' => fn ($query) => $query->with('property:id,code,title')->latest('id'),
        ]);

        return Inertia::render('dashboard/contacts/edit', [
            'contact' => [
                ...$this->present($contact, detailed: true),
                'updated_at' => $contact->updated_at?->toIso8601String(),
            ],
            'properties' => $contact->properties->map(fn (Property $property): array => [
                'id' => $property->id,
                'code' => $property->code,
                'title' => $property->title,
                'operation_label' => $property->operation_type->label(),
                'operation_type' => $property->operation_type->value,
                'price' => $property->price,
                'currency_symbol' => $property->currency->symbol(),
                'cover_url' => $property->coverImage?->url,
                'images_count' => (int) $property->images_count,
                'inquiries_count' => (int) $property->inquiries_count,
                'commercial_status' => $property->commercial_status->value,
                'commercial_label' => $property->commercial_status->label(),
                'publication_status' => $property->publication_status->value,
                'publication_label' => $property->publication_status->label(),
            ])->values()->all(),
            'inquiries' => $contact->inquiries->map(fn (Inquiry $inquiry): array => [
                'id' => $inquiry->id,
                'number' => sprintf('%06d', $inquiry->id),
                'property_title' => $inquiry->property->title,
                'property_code' => $inquiry->property->code,
                'status' => $inquiry->status->value,
                'status_label' => $inquiry->status->label(),
                'created_at' => $inquiry->created_at?->toIso8601String(),
            ])->values()->all(),
            'options' => $this->options(),
            'staff' => $this->staff(),
        ]);
    }

    public function update(SaveContactRequest $request, Contact $contact): RedirectResponse
    {
        $contact->fill($request->validated());
        $contact->updated_by = $request->user()->id;
        $contact->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Contacto actualizado.']);

        return to_route('dashboard.contacts.edit', $contact);
    }

    /**
     * Alterna el contacto entre activo e inactivo.
     */
    public function toggle(Request $request, Contact $contact): RedirectResponse
    {
        $this->authorize('update', $contact);

        $contact->update([
            'status' => $contact->status === ContactStatus::Active ? ContactStatus::Inactive : ContactStatus::Active,
            'updated_by' => $request->user()->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $contact->status === ContactStatus::Active ? 'Contacto activado.' : 'Contacto desactivado.',
        ]);

        return back();
    }

    public function destroy(Contact $contact): RedirectResponse
    {
        $this->authorize('delete', $contact);

        if ($contact->properties()->exists()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'No puedes eliminar un propietario con propiedades vinculadas. Reasigna o desvincula sus propiedades primero.',
            ]);

            return back();
        }

        $contact->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Contacto eliminado.']);

        return to_route('dashboard.contacts.index');
    }

    /**
     * @return array<string, list<array{value: string, label: string}>>
     */
    private function options(): array
    {
        return [
            'types' => EnumOptions::from(ContactType::class),
            'statuses' => EnumOptions::from(ContactStatus::class),
            'document_types' => EnumOptions::from(DocumentType::class),
        ];
    }

    /**
     * @return array<int, array{id: int, name: string}>
     */
    private function staff(): array
    {
        return User::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (User $user): array => ['id' => $user->id, 'name' => $user->name])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Contact $contact, bool $detailed = false): array
    {
        $summary = [
            'id' => $contact->id,
            'type' => $contact->type->value,
            'type_label' => $contact->type->label(),
            'status' => $contact->status->value,
            'status_label' => $contact->status->label(),
            'name' => $contact->name,
            'company_name' => $contact->company_name,
            'email' => $contact->email,
            'phone' => $contact->phone,
            'specialty' => $contact->specialty,
            'assignee' => $contact->assignee?->name,
            'properties_count' => $contact->properties_count ?? null,
            'created_at' => $contact->created_at?->toIso8601String(),
        ];

        if (! $detailed) {
            return $summary;
        }

        return [
            ...$summary,
            'document_type' => $contact->document_type?->value,
            'document_number' => $contact->document_number,
            'secondary_phone' => $contact->secondary_phone,
            'address' => $contact->address,
            'district' => $contact->district,
            'source' => $contact->source,
            'notes' => $contact->notes,
            'assigned_to' => $contact->assigned_to,
        ];
    }
}
