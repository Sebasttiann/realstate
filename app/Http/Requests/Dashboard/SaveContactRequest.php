<?php

namespace App\Http\Requests\Dashboard;

use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Enums\DocumentType;
use App\Models\Contact;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Valida la creación y la edición de un contacto del directorio.
 */
class SaveContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        $contact = $this->route('contact');

        return $contact instanceof Contact
            ? ($this->user()?->can('update', $contact) ?? false)
            : ($this->user()?->can('create', Contact::class) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(ContactType::class)],
            'status' => ['required', Rule::enum(ContactStatus::class)],
            'name' => ['required', 'string', 'max:255'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'document_type' => ['nullable', 'required_with:document_number', Rule::enum(DocumentType::class)],
            'document_number' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+()\-\s]+$/'],
            'secondary_phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+()\-\s]+$/'],
            'address' => ['nullable', 'string', 'max:255'],
            'district' => ['nullable', 'string', 'max:80'],
            'specialty' => ['nullable', 'string', 'max:100'],
            'source' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'assigned_to' => ['nullable', 'integer', Rule::exists(User::class, 'id')->where('is_active', true)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'phone.regex' => 'El teléfono solo puede contener números, espacios y los símbolos + - ( ).',
            'secondary_phone.regex' => 'El teléfono solo puede contener números, espacios y los símbolos + - ( ).',
            'document_type.required_with' => 'Indica el tipo de documento.',
        ];
    }

    /**
     * Un contacto necesita al menos una vía de contacto.
     *
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if (! $this->filled('email') && ! $this->filled('phone')) {
                    $validator->errors()->add('phone', 'Ingresa al menos un teléfono o un correo electrónico.');
                }

                $contact = $this->route('contact');

                if ($contact instanceof Contact
                    && $this->input('type') !== ContactType::Owner->value
                    && $contact->properties()->exists()) {
                    $validator->errors()->add('type', 'Este contacto tiene propiedades vinculadas, así que debe seguir siendo propietario.');
                }
            },
        ];
    }
}
