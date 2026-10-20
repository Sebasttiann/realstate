<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\InquiryStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\UpdateInquiryRequest;
use App\Models\Inquiry;
use App\Models\User;
use App\Support\EnumOptions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    /** Columnas del tablero kanban, en orden. */
    private const KANBAN_STATUSES = [
        InquiryStatus::New,
        InquiryStatus::Contacted,
        InquiryStatus::InProgress,
        InquiryStatus::Closed,
    ];

    private const KANBAN_LIMIT = 30;

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Inquiry::class);

        $filters = $request->only(['q', 'status', 'property', 'view']);
        $isKanban = ($filters['view'] ?? null) === 'kanban';

        $filtered = fn (bool $withStatus = true): Builder => Inquiry::query()
            ->when($filters['q'] ?? null, function (Builder $query, string $term): void {
                $like = '%'.$term.'%';
                $query->where(function (Builder $query) use ($like): void {
                    $query->where('name', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('phone', 'like', $like);
                });
            })
            ->when($withStatus ? ($filters['status'] ?? null) : null, fn (Builder $query, string $value) => $query->where('status', $value))
            ->when($filters['property'] ?? null, function (Builder $query, string $term): void {
                $like = '%'.$term.'%';
                $query->whereHas('property', fn (Builder $property) => $property
                    ->where('title', 'like', $like)
                    ->orWhere('code', 'like', $like));
            });

        /** @var array<string, int> $countsByStatus */
        $countsByStatus = $filtered(false)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->all();

        $inquiries = $isKanban ? null : $filtered()
            ->with(['property:id,code,title,slug', 'assignee:id,name'])
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Inquiry $inquiry): array => $this->present($inquiry));

        $kanban = ! $isKanban ? null : array_map(
            fn (InquiryStatus $status): array => [
                'status' => $status->value,
                'label' => $status->label(),
                'total' => (int) ($countsByStatus[$status->value] ?? 0),
                'items' => $filtered(false)
                    ->with(['property:id,code,title,slug', 'assignee:id,name'])
                    ->where('status', $status)
                    ->latest('id')
                    ->limit(self::KANBAN_LIMIT)
                    ->get()
                    ->map(fn (Inquiry $inquiry): array => $this->present($inquiry))
                    ->all(),
            ],
            self::KANBAN_STATUSES,
        );

        return Inertia::render('dashboard/inquiries/index', [
            'inquiries' => $inquiries,
            'kanban' => $kanban,
            'filters' => (object) $filters,
            'statuses' => EnumOptions::from(InquiryStatus::class),
            'counts' => [
                'all' => array_sum($countsByStatus),
                ...array_map('intval', $countsByStatus),
            ],
            'summary' => [
                'total' => Inquiry::query()->count(),
                'new' => Inquiry::query()->where('status', InquiryStatus::New)->count(),
                'unassigned' => Inquiry::query()
                    ->whereNull('assigned_to')
                    ->whereIn('status', [InquiryStatus::New, InquiryStatus::Contacted, InquiryStatus::InProgress])
                    ->count(),
            ],
        ]);
    }

    public function show(Inquiry $inquiry): Response
    {
        $this->authorize('view', $inquiry);

        $inquiry->load(['property.coverImage', 'assignee:id,name', 'notes.author:id,name', 'contact']);

        return Inertia::render('dashboard/inquiries/show', [
            'inquiry' => [
                ...$this->present($inquiry),
                'message' => $inquiry->message,
                'source_url' => $inquiry->source_url,
                'ip_address' => $inquiry->ip_address,
                'assigned_to' => $inquiry->assigned_to,
                'contact' => $inquiry->contact === null ? null : [
                    'id' => $inquiry->contact->id,
                    'name' => $inquiry->contact->name,
                    'type' => $inquiry->contact->type->value,
                    'type_label' => $inquiry->contact->type->label(),
                    'is_deleted' => $inquiry->contact->trashed(),
                ],
                'property' => [
                    'id' => $inquiry->property->id,
                    'code' => $inquiry->property->code,
                    'title' => $inquiry->property->title,
                    'slug' => $inquiry->property->slug,
                    'cover_url' => $inquiry->property->coverImage?->url,
                    'is_deleted' => $inquiry->property->trashed(),
                    'bedrooms' => $inquiry->property->bedrooms,
                    'area' => $inquiry->property->built_area ?? $inquiry->property->total_area,
                    'price' => $inquiry->property->price,
                    'currency_symbol' => $inquiry->property->currency->symbol(),
                    'operation_type' => $inquiry->property->operation_type->value,
                    'commercial_status' => $inquiry->property->commercial_status->value,
                    'commercial_label' => $inquiry->property->commercial_status->label(),
                ],
                'notes' => $inquiry->notes->map(fn ($note): array => [
                    'id' => $note->id,
                    'note' => $note->note,
                    'author' => $note->author->name,
                    'created_at' => $note->created_at?->toIso8601String(),
                ])->values()->all(),
            ],
            'statuses' => EnumOptions::from(InquiryStatus::class),
            'staff' => User::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'previousId' => Inquiry::query()->where('id', '>', $inquiry->id)->orderBy('id')->value('id'),
            'nextId' => Inquiry::query()->where('id', '<', $inquiry->id)->orderByDesc('id')->value('id'),
        ]);
    }

    public function update(UpdateInquiryRequest $request, Inquiry $inquiry): RedirectResponse
    {
        $inquiry->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => $this->updateMessage($inquiry, $request->validated())]);

        return back();
    }

    /**
     * Mensaje de confirmación que nombra el cambio hecho.
     *
     * @param  array<string, mixed>  $changes
     */
    private function updateMessage(Inquiry $inquiry, array $changes): string
    {
        $number = sprintf('#%06d', $inquiry->id);

        if (array_key_exists('status', $changes)) {
            return "Consulta {$number} movida a «{$inquiry->status->label()}».";
        }

        if (array_key_exists('assigned_to', $changes)) {
            $assignee = $inquiry->assignee()->value('name');

            return $assignee === null
                ? "Consulta {$number} sin responsable."
                : "Consulta {$number} asignada a {$assignee}.";
        }

        return 'Consulta actualizada.';
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Inquiry $inquiry): array
    {
        return [
            'id' => $inquiry->id,
            'number' => sprintf('%06d', $inquiry->id),
            'name' => $inquiry->name,
            'phone' => $inquiry->phone,
            'email' => $inquiry->email,
            'status' => $inquiry->status->value,
            'status_label' => $inquiry->status->label(),
            'created_at' => $inquiry->created_at?->toIso8601String(),
            'property_title' => $inquiry->property->title,
            'property_code' => $inquiry->property->code,
            'assignee' => $inquiry->assignee?->name,
        ];
    }
}
