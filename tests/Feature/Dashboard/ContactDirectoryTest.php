<?php

use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Models\Contact;
use App\Models\User;

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function contactPayload(array $overrides = []): array
{
    return array_merge([
        'type' => 'client',
        'status' => 'active',
        'name' => 'Lucía Torres',
        'phone' => '987654321',
        'email' => 'lucia@example.com',
    ], $overrides);
}

test('guests cannot access the directory', function () {
    $this->get(route('dashboard.contacts.index'))->assertRedirect(route('login'));
});

test('admins and assistants can create contacts of every type', function (string $role, string $type) {
    $user = User::factory()->{$role}()->create();

    $this->actingAs($user)
        ->post(route('dashboard.contacts.store'), contactPayload(['type' => $type]))
        ->assertRedirect(route('dashboard.contacts.index', ['type' => $type]));

    $contact = Contact::query()->firstOrFail();

    expect($contact->type->value)->toBe($type)
        ->and($contact->status)->toBe(ContactStatus::Active)
        ->and($contact->created_by)->toBe($user->id);
})->with(['admin', 'assistant'])->with(['client', 'lead', 'owner', 'broker', 'supplier']);

test('a supplier can store company, document and specialty', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dashboard.contacts.store'), contactPayload([
        'type' => 'supplier',
        'name' => 'Notaría Pérez',
        'company_name' => 'Pérez & Asociados SAC',
        'document_type' => 'ruc',
        'document_number' => '20123456789',
        'specialty' => 'Notaría',
    ]))->assertRedirect();

    $contact = Contact::query()->firstOrFail();

    expect($contact->specialty)->toBe('Notaría')
        ->and($contact->document_type->value)->toBe('ruc');
});

test('contact data is validated', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dashboard.contacts.store'), [
        'type' => 'vecino',
        'status' => 'dormido',
        'name' => '',
        'email' => 'no-es-correo',
        'phone' => 'abc',
        'document_number' => '12345678',
    ])->assertSessionHasErrors(['type', 'status', 'name', 'email', 'phone', 'document_type']);

    expect(Contact::query()->count())->toBe(0);
});

test('a contact needs a phone or an email', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('dashboard.contacts.store'), contactPayload(['phone' => null, 'email' => null]))
        ->assertSessionHasErrors('phone');

    $this->actingAs($user)
        ->post(route('dashboard.contacts.store'), contactPayload(['phone' => null]))
        ->assertSessionHasNoErrors();
});

test('only active staff can be assigned as responsible', function () {
    $user = User::factory()->create();
    $inactive = User::factory()->inactive()->create();

    $this->actingAs($user)
        ->post(route('dashboard.contacts.store'), contactPayload(['assigned_to' => $inactive->id]))
        ->assertSessionHasErrors('assigned_to');
});

test('a contact can be updated and its type changed', function () {
    $user = User::factory()->create();
    $contact = Contact::factory()->ofType(ContactType::Lead)->create();

    $this->actingAs($user)->put(route('dashboard.contacts.update', $contact), contactPayload([
        'type' => 'client',
        'name' => 'Nombre actualizado',
        'status' => 'inactive',
    ]))->assertRedirect();

    $contact->refresh();

    expect($contact->type)->toBe(ContactType::Client)
        ->and($contact->name)->toBe('Nombre actualizado')
        ->and($contact->status)->toBe(ContactStatus::Inactive)
        ->and($contact->updated_by)->toBe($user->id);
});

test('a contact can be activated and deactivated', function () {
    $user = User::factory()->assistant()->create();
    $contact = Contact::factory()->create();

    $this->actingAs($user)->patch(route('dashboard.contacts.toggle', $contact))->assertRedirect();
    expect($contact->fresh()->status)->toBe(ContactStatus::Inactive);

    $this->actingAs($user)->patch(route('dashboard.contacts.toggle', $contact))->assertRedirect();
    expect($contact->fresh()->status)->toBe(ContactStatus::Active);
});

test('the directory is listed by type with counters', function () {
    $user = User::factory()->create();
    Contact::factory()->ofType(ContactType::Client)->count(3)->create();
    Contact::factory()->ofType(ContactType::Owner)->count(2)->create();
    Contact::factory()->supplier()->create();

    $this->actingAs($user)->get(route('dashboard.contacts.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/contacts/index')
            ->has('contacts.data', 6)
            ->where('counts.all', 6)
            ->where('counts.client', 3)
            ->where('counts.owner', 2)
            ->where('counts.supplier', 1));

    $this->actingAs($user)->get(route('dashboard.contacts.index', ['type' => 'owner']))
        ->assertInertia(fn ($page) => $page->has('contacts.data', 2));
});

test('the directory can be filtered by status and searched', function () {
    $user = User::factory()->create();
    Contact::factory()->ofType(ContactType::Broker)->create(['name' => 'Ana Broker', 'phone' => '911222333']);
    Contact::factory()->ofType(ContactType::Broker)->inactive()->create(['name' => 'Beto Broker']);
    Contact::factory()->ofType(ContactType::Client)->create(['name' => 'Carla Cliente', 'document_number' => '70112233']);

    $this->actingAs($user)->get(route('dashboard.contacts.index', ['type' => 'broker', 'status' => 'inactive']))
        ->assertInertia(fn ($page) => $page->has('contacts.data', 1)->where('contacts.data.0.name', 'Beto Broker'));

    $this->actingAs($user)->get(route('dashboard.contacts.index', ['q' => '911222']))
        ->assertInertia(fn ($page) => $page->has('contacts.data', 1)->where('contacts.data.0.name', 'Ana Broker'));

    $this->actingAs($user)->get(route('dashboard.contacts.index', ['q' => '70112233']))
        ->assertInertia(fn ($page) => $page->has('contacts.data', 1)->where('contacts.data.0.name', 'Carla Cliente'));
});

test('only admins can delete contacts', function () {
    $contact = Contact::factory()->create();

    $this->actingAs(User::factory()->assistant()->create())
        ->delete(route('dashboard.contacts.destroy', $contact))
        ->assertForbidden();

    expect($contact->fresh())->not->toBeNull();

    $this->actingAs(User::factory()->admin()->create())
        ->delete(route('dashboard.contacts.destroy', $contact))
        ->assertRedirect(route('dashboard.contacts.index'));

    expect(Contact::query()->find($contact->id))->toBeNull()
        ->and(Contact::withTrashed()->find($contact->id))->not->toBeNull();
});

test('the create form preselects the requested type', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('dashboard.contacts.create', ['type' => 'broker']))
        ->assertInertia(fn ($page) => $page->where('defaultType', 'broker'));

    $this->actingAs($user)->get(route('dashboard.contacts.create', ['type' => 'invalido']))
        ->assertInertia(fn ($page) => $page->where('defaultType', 'client'));
});
