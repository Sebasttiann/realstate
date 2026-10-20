<?php

use App\Enums\ContactType;
use App\Models\Contact;
use App\Models\Property;
use App\Models\User;

test('a property can be created with an owner from the directory', function () {
    $user = User::factory()->assistant()->create();
    $owner = Contact::factory()->ofType(ContactType::Owner)->create();

    $this->actingAs($user)
        ->post(route('dashboard.properties.store'), propertyPayload(['owner_id' => $owner->id]))
        ->assertRedirect();

    $property = Property::query()->firstOrFail();

    expect($property->owner_id)->toBe($owner->id)
        ->and($property->owner->is($owner))->toBeTrue()
        ->and($owner->properties)->toHaveCount(1);
});

test('the owner is optional and can be changed or removed', function () {
    $user = User::factory()->create();
    $first = Contact::factory()->ofType(ContactType::Owner)->create();
    $second = Contact::factory()->ofType(ContactType::Owner)->create();
    $property = Property::factory()->create(['owner_id' => $first->id]);

    $this->actingAs($user)->put(route('dashboard.properties.update', $property), propertyPayload(['owner_id' => $second->id]));
    expect($property->fresh()->owner_id)->toBe($second->id);

    $this->actingAs($user)->put(route('dashboard.properties.update', $property), propertyPayload(['owner_id' => '']));
    expect($property->fresh()->owner_id)->toBeNull();
});

test('only owners of the directory can be linked to a property', function () {
    $user = User::factory()->create();
    $client = Contact::factory()->ofType(ContactType::Client)->create();
    $deleted = Contact::factory()->ofType(ContactType::Owner)->create();
    $deleted->delete();

    foreach ([$client->id, $deleted->id, 9999] as $invalid) {
        $this->actingAs($user)
            ->post(route('dashboard.properties.store'), propertyPayload(['owner_id' => $invalid]))
            ->assertSessionHasErrors('owner_id');
    }

    expect(Property::query()->count())->toBe(0);
});

test('the property forms list active owners and keep the current one', function () {
    $user = User::factory()->create();
    $active = Contact::factory()->ofType(ContactType::Owner)->create(['name' => 'Activo']);
    $current = Contact::factory()->ofType(ContactType::Owner)->inactive()->create(['name' => 'Actual inactivo']);
    Contact::factory()->ofType(ContactType::Owner)->inactive()->create(['name' => 'Otro inactivo']);
    Contact::factory()->ofType(ContactType::Client)->create();
    $property = Property::factory()->create(['owner_id' => $current->id]);

    $this->actingAs($user)->get(route('dashboard.properties.create'))
        ->assertInertia(fn ($page) => $page->has('owners', 1)->where('owners.0.id', $active->id));

    $this->actingAs($user)->get(route('dashboard.properties.edit', $property))
        ->assertInertia(fn ($page) => $page
            ->has('owners', 2)
            ->where('property.owner_id', $current->id)
            ->where('property.owner_name', 'Actual inactivo'));
});

test('the owner file lists their properties', function () {
    $user = User::factory()->create();
    $owner = Contact::factory()->ofType(ContactType::Owner)->create();
    Property::factory()->count(2)->create(['owner_id' => $owner->id]);
    Property::factory()->create();

    $this->actingAs($user)->get(route('dashboard.contacts.edit', $owner))
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/contacts/edit')
            ->has('properties', 2)
            ->has('properties.0.code'));
});

test('an owner with properties cannot be deleted or changed to another type', function () {
    $admin = User::factory()->admin()->create();
    $owner = Contact::factory()->ofType(ContactType::Owner)->create();
    Property::factory()->create(['owner_id' => $owner->id]);

    $this->actingAs($admin)->delete(route('dashboard.contacts.destroy', $owner))->assertRedirect();
    expect($owner->fresh())->not->toBeNull();

    $this->actingAs($admin)->put(route('dashboard.contacts.update', $owner), contactPayload(['type' => 'client']))
        ->assertSessionHasErrors('type');
    expect($owner->fresh()->type)->toBe(ContactType::Owner);
});

test('an owner without properties can be deleted', function () {
    $admin = User::factory()->admin()->create();
    $owner = Contact::factory()->ofType(ContactType::Owner)->create();

    $this->actingAs($admin)->delete(route('dashboard.contacts.destroy', $owner));

    expect(Contact::query()->find($owner->id))->toBeNull();
});

test('the property list shows the owner name', function () {
    $user = User::factory()->create();
    $owner = Contact::factory()->ofType(ContactType::Owner)->create(['name' => 'María Propietaria']);
    Property::factory()->create(['owner_id' => $owner->id]);

    $this->actingAs($user)->get(route('dashboard.properties.index'))
        ->assertInertia(fn ($page) => $page->where('properties.data.0.owner_name', 'María Propietaria'));
});
