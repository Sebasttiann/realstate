<?php

namespace App\Http\Controllers\Dashboard;

use App\Actions\Contacts\AddInquiryToDirectory;
use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\Inquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InquiryContactController extends Controller
{
    /**
     * Agrega al solicitante de una consulta al directorio como lead, evitando duplicados.
     */
    public function store(Request $request, Inquiry $inquiry, AddInquiryToDirectory $addToDirectory): RedirectResponse
    {
        $this->authorize('update', $inquiry);
        $this->authorize('create', Contact::class);

        if ($inquiry->contact_id !== null && $inquiry->contact?->trashed() === false) {
            Inertia::flash('toast', ['type' => 'info', 'message' => 'Esta consulta ya está vinculada al directorio.']);

            return back();
        }

        $result = $addToDirectory->handle($inquiry, $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $result['created']
                ? 'Lead agregado al directorio.'
                : 'Ya existía en el directorio: se vinculó con el contacto existente.',
        ]);

        return back();
    }
}
