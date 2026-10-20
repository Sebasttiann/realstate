<?php

namespace Database\Seeders;

use App\Models\Amenity;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AmenitySeeder extends Seeder
{
    public function run(): void
    {
        $amenities = [
            'Piscina' => 'waves',
            'Gimnasio' => 'dumbbell',
            'Terraza' => 'sun',
            'Jardín' => 'trees',
            'Parrilla' => 'flame',
            'Seguridad' => 'shield-check',
            'Portería' => 'door-open',
            'Área de juegos' => 'puzzle',
            'Área común' => 'users',
            'Sala de reuniones' => 'presentation',
            'Depósito' => 'archive',
            'Lavandería' => 'washing-machine',
            'Balcón' => 'fence',
        ];

        foreach ($amenities as $name => $icon) {
            Amenity::query()->updateOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'icon' => $icon],
            );
        }
    }
}
