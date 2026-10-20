<?php

namespace App\Http\Requests\Dashboard;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Validator;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $target */
        $target = $this->route('user');

        return $this->user()?->can('update', $target) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var User $target */
        $target = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class)->ignore($target->id)],
            'password' => ['nullable', 'string', Password::default()],
            'role' => ['required', Rule::enum(UserRole::class)],
            'is_active' => ['boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['is_active' => $this->boolean('is_active')]);
    }

    /**
     * Un administrador no puede quitarse su propio rol ni desactivarse.
     *
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                /** @var User $target */
                $target = $this->route('user');

                if ($this->user()?->is($target)) {
                    if ($this->input('role') !== UserRole::Admin->value) {
                        $validator->errors()->add('role', 'No puedes quitarte tu propio rol de administrador.');
                    }

                    if (! $this->boolean('is_active')) {
                        $validator->errors()->add('is_active', 'No puedes desactivar tu propia cuenta.');
                    }
                }
            },
        ];
    }
}
