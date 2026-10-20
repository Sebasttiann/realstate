<?php

namespace Database\Seeders;

use App\Enums\CommercialStatus;
use App\Enums\ContactType;
use App\Enums\InquiryStatus;
use App\Models\Amenity;
use App\Models\Contact;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * Los usuarios y propiedades de demostración solo se crean fuera de producción.
     */
    public function run(): void
    {
        $this->call(AmenitySeeder::class);

        if (app()->isProduction()) {
            return;
        }

        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@tuinmueble.com'],
            [
                'name' => 'Administrador',
                'password' => 'password',
                'role' => 'admin',
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        $assistant = User::query()->updateOrCreate(
            ['email' => 'asistente@tuinmueble.com'],
            [
                'name' => 'María González',
                'password' => 'password',
                'role' => 'assistant',
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        if (! Contact::query()->exists()) {
            foreach ([ContactType::Client, ContactType::Lead, ContactType::Owner, ContactType::Broker] as $type) {
                Contact::factory()->count(4)->ofType($type)->create(['assigned_to' => $assistant->id, 'created_by' => $admin->id]);
                Contact::factory()->ofType($type)->inactive()->create(['created_by' => $admin->id]);
            }

            foreach (['Notaría', 'Tasación', 'Fotografía', 'Mantenimiento'] as $specialty) {
                Contact::factory()->supplier($specialty)->create(['created_by' => $admin->id]);
            }
        }

        if (Property::query()->exists()) {
            return;
        }

        $amenityIds = Amenity::query()->pluck('id');

        Property::factory()
            ->count(24)
            ->published()
            ->create(['created_by' => $admin->id, 'updated_by' => $admin->id])
            ->each(function (Property $property, int $index) use ($amenityIds): void {
                foreach (range(0, 3) as $position) {
                    PropertyImage::query()->create([
                        'property_id' => $property->id,
                        'path' => sprintf('https://picsum.photos/seed/prop%d-%d/1200/800', $property->id, $position),
                        'alt_text' => $property->title,
                        'position' => $position,
                        'is_cover' => $position === 0,
                    ]);
                }

                $property->amenities()->sync($amenityIds->random(random_int(3, 7)));

                if ($index % 8 === 7) {
                    $property->update(['commercial_status' => CommercialStatus::Sold]);
                }
            });

        $owners = Contact::query()->where('type', ContactType::Owner)->get();

        if ($owners->isNotEmpty()) {
            Property::query()->get()->each(
                fn (Property $property) => $property->update(['owner_id' => $owners->random()->id]),
            );
        }

        Property::factory()
            ->count(4)
            ->draft()
            ->create(['created_by' => $assistant->id, 'updated_by' => $assistant->id]);

        $published = Property::query()->published()->get();

        foreach ([InquiryStatus::New, InquiryStatus::New, InquiryStatus::Contacted, InquiryStatus::InProgress, InquiryStatus::Closed] as $status) {
            Inquiry::factory()->status($status)->create([
                'property_id' => $published->random()->id,
                'assigned_to' => $status === InquiryStatus::New ? null : $assistant->id,
            ]);
        }
    }
}
