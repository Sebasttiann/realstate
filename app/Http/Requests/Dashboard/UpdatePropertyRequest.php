<?php

namespace App\Http\Requests\Dashboard;

use App\Concerns\PropertyRules;
use App\Enums\PublicationStatus;
use App\Models\Property;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdatePropertyRequest extends FormRequest
{
    use PropertyRules;

    public function authorize(): bool
    {
        /** @var Property $property */
        $property = $this->route('property');

        return $this->user()?->can('update', $property) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->propertyRules();
    }

    /**
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                /** @var Property $property */
                $property = $this->route('property');

                if ($this->input('publication_status') === PublicationStatus::Published->value
                    && ! $property->images()->exists()) {
                    $validator->errors()->add('publication_status', 'Sube al menos una fotografía para publicar la propiedad.');
                }
            },
        ];
    }
}
