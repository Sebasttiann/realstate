<?php

use App\Enums\CommercialStatus;
use App\Models\Amenity;
use App\Models\Property;
use App\Models\PropertyImage;

test('the home page renders', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('public/home')->has('featured'));
});

test('static pages render', function (string $routeName) {
    $this->get(route($routeName))->assertOk();
})->with(['about', 'contact']);

test('draft properties do not appear publicly', function () {
    $draft = Property::factory()->draft()->create();

    $this->get(route('properties.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('properties.data', 0));

    $this->get(route('properties.show', $draft->slug))->assertNotFound();
});

test('published properties appear publicly and on the home page', function () {
    $property = Property::factory()->published()->create();

    $this->get(route('properties.index'))
        ->assertInertia(fn ($page) => $page
            ->has('properties.data', 1)
            ->where('properties.data.0.slug', $property->slug));

    $this->get(route('home'))
        ->assertInertia(fn ($page) => $page->has('featured', 1));
});

test('inactive properties and soft deleted properties are hidden', function () {
    Property::factory()->published()->create(['commercial_status' => CommercialStatus::Inactive]);
    $deleted = Property::factory()->published()->create();
    $deleted->delete();

    $this->get(route('properties.index'))
        ->assertInertia(fn ($page) => $page->has('properties.data', 0));
});

test('sold properties remain visible with their status', function () {
    Property::factory()->published()->create(['commercial_status' => CommercialStatus::Sold]);

    $this->get(route('properties.index'))
        ->assertInertia(fn ($page) => $page
            ->has('properties.data', 1)
            ->where('properties.data.0.commercial_status', 'sold'));
});

test('properties can be filtered through url parameters', function () {
    Property::factory()->published()->sale()->create(['district' => 'Miraflores', 'bedrooms' => 3, 'bathrooms' => 2, 'price' => 200000, 'property_type' => 'apartment']);
    Property::factory()->published()->sale()->create(['district' => 'Miraflores', 'bedrooms' => 1, 'bathrooms' => 1, 'price' => 90000, 'property_type' => 'apartment']);
    Property::factory()->published()->rent()->create(['district' => 'Surco', 'bedrooms' => 3, 'bathrooms' => 2, 'price' => 1500, 'property_type' => 'house']);

    $count = fn (array $query) => $this->get(route('properties.index', $query))->viewData('page')['props']['properties']['total'];

    expect($count([]))->toBe(3)
        ->and($count(['operation' => 'sale']))->toBe(2)
        ->and($count(['operation' => 'rent']))->toBe(1)
        ->and($count(['district' => 'Miraflores']))->toBe(2)
        ->and($count(['type' => 'house']))->toBe(1)
        ->and($count(['operation' => 'sale', 'bedrooms' => 3]))->toBe(1)
        ->and($count(['bathrooms' => 2]))->toBe(2)
        ->and($count(['min_price' => 100000]))->toBe(1)
        ->and($count(['operation' => 'sale', 'max_price' => 100000]))->toBe(1);
});

test('invalid filter values are rejected', function () {
    $this->get(route('properties.index', ['operation' => 'trade']))
        ->assertSessionHasErrors('operation');
});

test('the property detail shows gallery, amenities and seo metadata', function () {
    $property = Property::factory()->published()->create(['short_description' => 'Una gran oportunidad']);
    PropertyImage::factory()->cover()->create(['property_id' => $property->id, 'path' => 'https://example.com/foto.jpg']);
    PropertyImage::factory()->create(['property_id' => $property->id, 'position' => 1]);
    $property->amenities()->attach(Amenity::factory()->count(2)->create());

    $this->get(route('properties.show', $property->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('public/properties/show')
            ->has('property.images', 2)
            ->has('property.amenities', 2)
            ->where('property.code', $property->code))
        ->assertSee('<link rel="canonical" href="'.route('properties.show', $property->slug).'">', false)
        ->assertSee('<meta property="og:image" content="https://example.com/foto.jpg">', false)
        ->assertSee('<meta name="description" content="Una gran oportunidad">', false);
});

test('the exact address is hidden unless the property allows it', function () {
    $hidden = Property::factory()->published()->create(['address' => 'Calle Secreta 123', 'show_exact_address' => false]);
    $shown = Property::factory()->published()->create(['address' => 'Calle Pública 456', 'show_exact_address' => true]);

    $this->get(route('properties.show', $hidden->slug))
        ->assertInertia(fn ($page) => $page->where('property.address', null)->where('property.latitude', null));

    $this->get(route('properties.show', $shown->slug))
        ->assertInertia(fn ($page) => $page->where('property.address', 'Calle Pública 456'));
});
