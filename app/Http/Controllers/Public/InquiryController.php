<?php

namespace App\Http\Controllers\Public;

use App\Enums\InquiryStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreInquiryRequest;
use App\Models\Property;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class InquiryController extends Controller
{
    public function store(StoreInquiryRequest $request, string $slug): RedirectResponse
    {
        $property = Property::query()->published()->where('slug', $slug)->firstOrFail();

        $property->inquiries()->create([
            ...$request->safe()->only(['name', 'phone', 'email', 'message']),
            'status' => InquiryStatus::New,
            'source_url' => mb_substr((string) $request->headers->get('referer', $request->fullUrl()), 0, 500),
            'ip_address' => $request->ip(),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => '¡Gracias! Recibimos tu consulta y te contactaremos pronto.',
        ]);

        return back();
    }
}
