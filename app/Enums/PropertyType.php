<?php

namespace App\Enums;

enum PropertyType: string
{
    case Apartment = 'apartment';
    case House = 'house';
    case Land = 'land';
    case Office = 'office';
    case Commercial = 'commercial';
    case Warehouse = 'warehouse';
    case BeachHouse = 'beach_house';
    case CountryHouse = 'country_house';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Apartment => 'Departamento',
            self::House => 'Casa',
            self::Land => 'Terreno',
            self::Office => 'Oficina',
            self::Commercial => 'Local comercial',
            self::Warehouse => 'Almacén',
            self::BeachHouse => 'Casa de playa',
            self::CountryHouse => 'Casa de campo',
            self::Other => 'Otro',
        };
    }
}
