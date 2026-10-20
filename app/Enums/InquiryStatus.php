<?php

namespace App\Enums;

enum InquiryStatus: string
{
    case New = 'new';
    case Contacted = 'contacted';
    case InProgress = 'in_progress';
    case Closed = 'closed';
    case Discarded = 'discarded';

    public function label(): string
    {
        return match ($this) {
            self::New => 'Nueva',
            self::Contacted => 'Contactado',
            self::InProgress => 'En seguimiento',
            self::Closed => 'Cerrada',
            self::Discarded => 'Descartada',
        };
    }
}
