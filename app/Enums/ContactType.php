<?php

namespace App\Enums;

enum ContactType: string
{
    case Client = 'client';
    case Lead = 'lead';
    case Owner = 'owner';
    case Broker = 'broker';
    case Supplier = 'supplier';

    public function label(): string
    {
        return match ($this) {
            self::Client => 'Cliente',
            self::Lead => 'Lead',
            self::Owner => 'Propietario',
            self::Broker => 'Broker',
            self::Supplier => 'Proveedor',
        };
    }

    public function pluralLabel(): string
    {
        return match ($this) {
            self::Client => 'Clientes',
            self::Lead => 'Leads',
            self::Owner => 'Propietarios',
            self::Broker => 'Brokers',
            self::Supplier => 'Proveedores',
        };
    }
}
