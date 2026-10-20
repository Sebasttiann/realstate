<?php

namespace App\Support;

use BackedEnum;

class EnumOptions
{
    /**
     * Convierte un enum con `label()` en opciones `{value, label}` para selects del frontend.
     *
     * @param  class-string<BackedEnum>  $enum
     * @return list<array{value: string, label: string}>
     */
    public static function from(string $enum): array
    {
        return array_map(
            fn (BackedEnum $case): array => [
                'value' => (string) $case->value,
                'label' => method_exists($case, 'label') ? $case->label() : (string) $case->value,
            ],
            $enum::cases(),
        );
    }
}
