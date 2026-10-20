<?php

namespace App\Actions\Contacts;

use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Models\Contact;
use App\Models\Inquiry;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class AddInquiryToDirectory
{
    /** Expresiones SQL que dejan solo los dígitos del teléfono (sin espacios, guiones, paréntesis, + ni puntos). */
    private const DIGITS_OF_PHONE = "replace(replace(replace(replace(replace(replace(phone, ' ', ''), '-', ''), '(', ''), ')', ''), '+', ''), '.', '')";

    private const DIGITS_OF_SECONDARY_PHONE = "replace(replace(replace(replace(replace(replace(secondary_phone, ' ', ''), '-', ''), '(', ''), ')', ''), '+', ''), '.', '')";

    /**
     * Vincula la consulta con un contacto del directorio. Si ya existe alguien con el mismo
     * correo o teléfono, reutiliza ese contacto; si no, crea uno nuevo de tipo lead.
     *
     * @return array{contact: Contact, created: bool}
     */
    public function handle(Inquiry $inquiry, User $user): array
    {
        return DB::transaction(function () use ($inquiry, $user): array {
            $contact = $this->findExisting($inquiry);
            $created = $contact === null;

            $contact ??= Contact::query()->create([
                'type' => ContactType::Lead,
                'status' => ContactStatus::Active,
                'name' => $inquiry->name,
                'email' => mb_strtolower($inquiry->email),
                'phone' => $inquiry->phone,
                'source' => 'Portal web',
                'notes' => sprintf(
                    'Consultó por %s (%s) el %s.',
                    $inquiry->property->title,
                    $inquiry->property->code,
                    $inquiry->created_at?->format('d/m/Y'),
                ),
                'assigned_to' => $inquiry->assignee?->is_active ? $inquiry->assigned_to : null,
                'created_by' => $user->id,
                'updated_by' => $user->id,
            ]);

            $inquiry->update(['contact_id' => $contact->id]);

            return ['contact' => $contact, 'created' => $created];
        });
    }

    /**
     * Busca un contacto con el mismo correo (sin distinguir mayúsculas) o el mismo teléfono,
     * comparando solo los dígitos para ignorar espacios, guiones y prefijos como +51.
     */
    private function findExisting(Inquiry $inquiry): ?Contact
    {
        $byEmail = Contact::query()
            ->whereRaw('lower(email) = ?', [mb_strtolower($inquiry->email)])
            ->orderBy('id')
            ->first();

        if ($byEmail !== null) {
            return $byEmail;
        }

        $digits = $this->digits($inquiry->phone);

        if (strlen($digits) < 6) {
            return null;
        }

        $tail = substr($digits, -9);

        return Contact::query()
            ->where(function (Builder $query) use ($tail): void {
                $query->orWhereRaw(self::DIGITS_OF_PHONE.' like ?', ['%'.$tail])
                    ->orWhereRaw(self::DIGITS_OF_SECONDARY_PHONE.' like ?', ['%'.$tail]);
            })
            ->orderBy('id')
            ->first();
    }

    private function digits(string $value): string
    {
        return preg_replace('/\D+/', '', $value) ?? '';
    }
}
