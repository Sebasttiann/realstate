<?php

namespace App\Enums;

enum CommercialStatus: string
{
    case Available = 'available';
    case Reserved = 'reserved';
    case Sold = 'sold';
    case Rented = 'rented';
    case Inactive = 'inactive';

    public function label(): string
    {
        return match ($this) {
            self::Available => 'Disponible',
            self::Reserved => 'Reservado',
            self::Sold => 'Vendido',
            self::Rented => 'Alquilado',
            self::Inactive => 'Inactivo',
        };
    }
}
