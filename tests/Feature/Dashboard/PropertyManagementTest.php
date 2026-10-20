<?php

use App\Enums\PublicationStatus;
use App\Models\Amenity;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
});

test('admin can create a complete property with photos and amenities', function () {
    $admin = User::factory()->admin()->create();
    $amenities = Amenity::factory()->count(2)->create();

    $response = $this->actingAs($admin)->post(route('dashboard.properties.store'), propertyPayload([
        'publication_status' => 'published',
        'amenities' => $amenities->pluck('id')->all(),
        'has_elevator' => 'on',
        'images' => [
            UploadedFile::fake()->image('uno.jpg'),
            UploadedFile::fake()->image('dos.png'),
        ],
    ]));

    $property = Property::query()->firstOrFail();

    $response->assertRedirect(route('dashboard.properties.edit', $property));

    expect($property->code)->toBe(sprintf('PROP-%05d', $property->id))
        ->and($property->slug)->toBe('departamento-moderno-en-miraflores')
        ->and($property->has_elevator)->toBeTrue()
        ->and($property->pets_allowed)->toBeFalse()
        ->and($property->isPublished())->toBeTrue()
        ->and($property->published_at)->not->toBeNull()
        ->and($property->created_by)->toBe($admin->id)
        ->and($property->amenities)->toHaveCount(2)
        ->and($property->images)->toHaveCount(2)
        ->and($property->images->where('is_cover', true))->toHaveCount(1);

    Storage::disk('public')->assertExists($property->images->first()->path);
});

test('assistant can create a property', function () {
    $assistant = User::factory()->assistant()->create();

    $this->actingAs($assistant)
        ->post(route('dashboard.properties.store'), propertyPayload())
        ->assertRedirect();

    expect(Property::query()->count())->toBe(1);
});

test('a property cannot be created with invalid data', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dashboard.properties.store'), propertyPayload([
        'title' => '',
        'price' => -5,
        'operation_type' => 'trade',
        'latitude' => 500,
    ]))->assertSessionHasErrors(['title', 'price', 'operation_type', 'latitude']);
});

test('slugs stay unique for properties with the same title', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dashboard.properties.store'), propertyPayload());
    $this->actingAs($user)->post(route('dashboard.properties.store'), propertyPayload());

    expect(Property::query()->pluck('slug')->all())
        ->toBe(['departamento-moderno-en-miraflores', 'departamento-moderno-en-miraflores-2']);
});

test('a property cannot be published without photos', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('dashboard.properties.store'), propertyPayload(['publication_status' => 'published']))
        ->assertSessionHasErrors('images');

    $property = Property::factory()->draft()->create();

    $this->actingAs($user)->patch(route('dashboard.properties.publish', $property));

    expect($property->fresh()->isPublished())->toBeFalse();
});

test('a property can be published and unpublished', function () {
    $user = User::factory()->create();
    $property = Property::factory()->draft()->create();
    PropertyImage::factory()->cover()->create(['property_id' => $property->id]);

    $this->actingAs($user)->patch(route('dashboard.properties.publish', $property));
    expect($property->fresh()->isPublished())->toBeTrue();

    $this->actingAs($user)->patch(route('dashboard.properties.publish', $property));
    expect($property->fresh()->publication_status)->toBe(PublicationStatus::Draft);
});

test('a property can be updated and tracks who edited it', function () {
    $assistant = User::factory()->assistant()->create();
    $property = Property::factory()->create();

    $this->actingAs($assistant)->put(route('dashboard.properties.update', $property), propertyPayload([
        'title' => 'Título actualizado',
        'commercial_status' => 'reserved',
    ]))->assertRedirect(route('dashboard.properties.edit', $property));

    $property->refresh();

    expect($property->title)->toBe('Título actualizado')
        ->and($property->commercial_status->value)->toBe('reserved')
        ->and($property->updated_by)->toBe($assistant->id);
});

test('a property can have multiple images managed from the dashboard', function () {
    $user = User::factory()->create();
    $property = Property::factory()->create();

    $this->actingAs($user)->post(route('dashboard.properties.images.store', $property), [
        'images' => [
            UploadedFile::fake()->image('a.jpg'),
            UploadedFile::fake()->image('b.webp'),
            UploadedFile::fake()->image('c.png'),
        ],
    ])->assertRedirect();

    $images = $property->images()->get();
    expect($images)->toHaveCount(3)->and($images->first()->is_cover)->toBeTrue();

    // Reordenar
    $order = $images->pluck('id')->reverse()->values()->all();
    $this->actingAs($user)->put(route('dashboard.properties.images.reorder', $property), ['order' => $order]);
    expect($property->images()->pluck('id')->all())->toBe($order);

    // Cambiar portada
    $newCover = $images->last();
    $this->actingAs($user)->patch(route('dashboard.properties.images.update', [$property, $newCover]), ['is_cover' => true]);
    expect($property->images()->where('is_cover', true)->pluck('id')->all())->toBe([$newCover->id]);

    // Eliminar la portada reasigna otra
    $this->actingAs($user)->delete(route('dashboard.properties.images.destroy', [$property, $newCover]));
    expect($property->images()->count())->toBe(2)
        ->and($property->images()->where('is_cover', true)->count())->toBe(1);
});

test('only jpg, png and webp images are accepted', function () {
    $user = User::factory()->create();
    $property = Property::factory()->create();

    $this->actingAs($user)->post(route('dashboard.properties.images.store', $property), [
        'images' => [UploadedFile::fake()->create('documento.pdf', 100, 'application/pdf')],
    ])->assertSessionHasErrors('images.0');

    $this->actingAs($user)->post(route('dashboard.properties.images.store', $property), [
        'images' => [UploadedFile::fake()->image('enorme.jpg')->size(6000)],
    ])->assertSessionHasErrors('images.0');

    expect($property->images()->count())->toBe(0);
});

test('images of another property cannot be modified through this property', function () {
    $user = User::factory()->create();
    $property = Property::factory()->create();
    $other = PropertyImage::factory()->create();

    $this->actingAs($user)
        ->delete(route('dashboard.properties.images.destroy', [$property, $other]))
        ->assertNotFound();
});

test('only admins can delete properties', function () {
    $property = Property::factory()->published()->create();

    $this->actingAs(User::factory()->assistant()->create())
        ->delete(route('dashboard.properties.destroy', $property))
        ->assertForbidden();

    expect($property->fresh())->not->toBeNull();

    $this->actingAs(User::factory()->admin()->create())
        ->delete(route('dashboard.properties.destroy', $property))
        ->assertRedirect(route('dashboard.properties.index'));

    expect(Property::query()->find($property->id))->toBeNull()
        ->and(Property::withTrashed()->find($property->id))->not->toBeNull();
});

test('the property list can be searched and filtered', function () {
    $user = User::factory()->create();
    Property::factory()->create(['title' => 'Casa especial en Surco', 'district' => 'Surco']);
    Property::factory()->count(3)->create(['district' => 'Barranco']);

    $this->actingAs($user)
        ->get(route('dashboard.properties.index', ['q' => 'especial']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/properties/index')
            ->has('properties.data', 1));
});
