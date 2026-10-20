<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\CommercialStatus;
use App\Enums\InquiryStatus;
use App\Enums\PublicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\PropertyResource;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * El administrador ve toda la inmobiliaria; el asistente solo lo suyo:
     * las propiedades que registró y las consultas que tiene asignadas.
     */
    public function __invoke(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $scoped = ! $user->isAdmin();

        $properties = fn (): Builder => Property::query()
            ->when($scoped, fn (Builder $query) => $query->where('created_by', $user->id));

        $inquiries = fn (): Builder => Inquiry::query()
            ->when($scoped, fn (Builder $query) => $query->where('assigned_to', $user->id));

        return Inertia::render('dashboard', [
            'scope' => $scoped ? 'mine' : 'all',
            'stats' => [
                'properties' => $properties()->count(),
                'published' => $properties()->where('publication_status', PublicationStatus::Published)->count(),
                'available' => $properties()->where('commercial_status', CommercialStatus::Available)->count(),
                'sold' => $properties()->where('commercial_status', CommercialStatus::Sold)->count(),
                'rented' => $properties()->where('commercial_status', CommercialStatus::Rented)->count(),
                'new_inquiries' => $inquiries()->where('status', InquiryStatus::New)->count(),
                'pending_inquiries' => $inquiries()
                    ->whereIn('status', [InquiryStatus::New, InquiryStatus::Contacted, InquiryStatus::InProgress])
                    ->count(),
            ],
            'recentProperties' => $properties()
                ->with('coverImage')
                ->latest('id')
                ->limit(5)
                ->get()
                ->map(fn (Property $property): array => PropertyResource::make($property)->resolve())
                ->all(),
            'recentInquiries' => $inquiries()
                ->with('property:id,code,title')
                ->latest('id')
                ->limit(6)
                ->get()
                ->map(fn (Inquiry $inquiry): array => $this->presentInquiry($inquiry))
                ->all(),
            'unassigned' => [
                'total' => Inquiry::query()->whereNull('assigned_to')
                    ->whereIn('status', [InquiryStatus::New, InquiryStatus::Contacted, InquiryStatus::InProgress])
                    ->count(),
                'items' => Inquiry::query()
                    ->with('property:id,code,title')
                    ->whereNull('assigned_to')
                    ->whereIn('status', [InquiryStatus::New, InquiryStatus::Contacted, InquiryStatus::InProgress])
                    ->latest('id')
                    ->limit(3)
                    ->get()
                    ->map(fn (Inquiry $inquiry): array => $this->presentInquiry($inquiry))
                    ->all(),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function presentInquiry(Inquiry $inquiry): array
    {
        return [
            'id' => $inquiry->id,
            'name' => $inquiry->name,
            'phone' => $inquiry->phone,
            'property_title' => $inquiry->property->title,
            'property_code' => $inquiry->property->code,
            'status' => $inquiry->status->value,
            'status_label' => $inquiry->status->label(),
            'created_at' => $inquiry->created_at?->toIso8601String(),
        ];
    }
}
