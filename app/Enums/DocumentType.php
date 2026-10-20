<?php

namespace App\Enums;

enum DocumentType: string
{
    case Dni = 'dni';
    case Ruc = 'ruc';
    case ForeignCard = 'ce';
    case Passport = 'passport';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Dni => 'DNI',
            self::Ruc => 'RUC',
            self::ForeignCard => 'Carné de extranjería',
            self::Passport => 'Pasaporte',
            self::Other => 'Otro',
        };
    }
}
