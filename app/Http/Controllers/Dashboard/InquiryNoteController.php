<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\StoreInquiryNoteRequest;
use App\Models\Inquiry;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class InquiryNoteController extends Controller
{
    public function store(StoreInquiryNoteRequest $request, Inquiry $inquiry): RedirectResponse
    {
        $inquiry->notes()->create([
            'user_id' => $request->user()->id,
            'note' => $request->validated('note'),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Nota agregada.']);

        return back();
    }
}
