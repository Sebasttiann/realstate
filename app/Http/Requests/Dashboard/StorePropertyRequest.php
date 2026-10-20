<?php

namespace App\Http\Requests\Dashboard;

use App\Concerns\PropertyRules;
use App\Enums\PublicationStatus;
use App\Models\Property;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StorePropertyRequest extends FormRequest
{
    use PropertyRules;

    public function authorize(): bool
    {
        return $this->user()?->can('create', Property::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [...$this->propertyRules(), ...$this->imageRules()];
    }

    /**
     * Una propiedad publicada necesita al menos una fotografía de portada.
     *
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->input('publication_status') === PublicationStatus::Published->value
                    && count($this->file('images', [])) === 0) {
                    $validator->errors()->add('images', 'Sube al menos una fotografía para publicar la propiedad.');
                }
            },
        ];
    }
}
