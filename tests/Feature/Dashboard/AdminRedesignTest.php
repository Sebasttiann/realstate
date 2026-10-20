<?php

use App\Enums\ContactType;
use App\Enums\InquiryStatus;
use App\Models\Contact;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\User;

test('the property detail page shows the property, its owner and recent inquiries', function () {
    $user = User::factory()->create();
    $owner = Contact::factory()->ofType(ContactType::Owner)->create(['name' => 'Allison Noriega']);
    $property = Property::factory()->published()->create(['owner_id' => $owner->id, 'updated_by' => $user->id]);
    PropertyImage::factory()->cover()->count(2)->create(['property_id' => $property->id]);
    Inquiry::factory()->count(5)->create(['property_id' => $property->id]);

    $this->actingAs($user)->get(route('dashboard.properties.show', $property))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/properties/show')
            ->where('property.code', $property->code)
            ->where('property.owner.name', 'Allison Noriega')
            ->where('property.updated_by_name', $user->name)
            ->where('property.inquiries_count', 5)
            ->has('property.images', 2)
            ->has('recentInquiries', 4));
});

test('guests cannot open the property detail page', function () {
    $property = Property::factory()->create();

    $this->get(route('dashboard.properties.show', $property))->assertRedirect(route('login'));
});

test('the property list reports photo counts, summary and the grid view', function () {
    $user = User::factory()->create();
    $property = Property::factory()->published()->create();
    PropertyImage::factory()->count(3)->create(['property_id' => $property->id]);
    Property::factory()->draft()->create();

    $this->actingAs($user)->get(route('dashboard.properties.index', ['view' => 'grid']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.view', 'grid')
            ->where('summary.total', 2)
            ->where('summary.published', 1)
            ->where('summary.draft', 1)
            ->where('properties.data.1.images_count', 3));
});

test('the inquiries list returns status counters and a kanban board', function () {
    $user = User::factory()->create();
    Inquiry::factory()->status(InquiryStatus::New)->count(2)->create();
    Inquiry::factory()->status(InquiryStatus::Contacted)->create(['assigned_to' => $user->id]);
    Inquiry::factory()->status(InquiryStatus::Discarded)->create();

    $this->actingAs($user)->get(route('dashboard.inquiries.index'))
        ->assertInertia(fn ($page) => $page
            ->where('counts.all', 4)
            ->where('counts.new', 2)
            ->where('summary.new', 2)
            ->where('summary.unassigned', 2)
            ->where('kanban', null)
            ->has('inquiries.data', 4));

    $this->actingAs($user)->get(route('dashboard.inquiries.index', ['view' => 'kanban']))
        ->assertInertia(fn ($page) => $page
            ->where('inquiries', null)
            ->has('kanban', 4)
            ->where('kanban.0.status', 'new')
            ->has('kanban.0.items', 2)
            ->where('kanban.1.total', 1)
            ->has('kanban.3.items', 0));
});

test('moving a kanban card updates the inquiry status', function () {
    $user = User::factory()->create();
    $inquiry = Inquiry::factory()->status(InquiryStatus::New)->create();

    $this->actingAs($user)
        ->patch(route('dashboard.inquiries.update', $inquiry), ['status' => 'in_progress'])
        ->assertRedirect();

    expect($inquiry->fresh()->status)->toBe(InquiryStatus::InProgress);
});

test('the inquiry detail exposes previous and next inquiries and property data', function () {
    $user = User::factory()->create();
    $older = Inquiry::factory()->create();
    $current = Inquiry::factory()->create();
    $newer = Inquiry::factory()->create();

    $this->actingAs($user)->get(route('dashboard.inquiries.show', $current))
        ->assertInertia(fn ($page) => $page
            ->where('previousId', $newer->id)
            ->where('nextId', $older->id)
            ->where('inquiry.property.commercial_status', 'available')
            ->has('inquiry.property.currency_symbol'));
});

test('the contact file lists the inquiries linked to a lead', function () {
    $user = User::factory()->create();
    $lead = Contact::factory()->ofType(ContactType::Lead)->create();
    Inquiry::factory()->count(2)->create(['contact_id' => $lead->id]);
    Inquiry::factory()->create();

    $this->actingAs($user)->get(route('dashboard.contacts.edit', $lead))
        ->assertInertia(fn ($page) => $page
            ->has('inquiries', 2)
            ->has('properties', 0)
            ->has('inquiries.0.property_code'));
});

test('updating a contact returns to its file', function () {
    $user = User::factory()->create();
    $contact = Contact::factory()->ofType(ContactType::Client)->create();

    $this->actingAs($user)->put(route('dashboard.contacts.update', $contact), [
        'type' => 'client',
        'status' => 'active',
        'name' => 'Nombre nuevo',
        'phone' => '987654321',
    ])->assertRedirect(route('dashboard.contacts.edit', $contact));
});

test('the directory reports owners property counts and inactive contacts', function () {
    $user = User::factory()->create();
    $owner = Contact::factory()->ofType(ContactType::Owner)->create();
    Property::factory()->count(2)->create(['owner_id' => $owner->id]);
    Contact::factory()->ofType(ContactType::Client)->inactive()->create();

    $this->actingAs($user)->get(route('dashboard.contacts.index', ['type' => 'owner']))
        ->assertInertia(fn ($page) => $page
            ->where('inactive', 1)
            ->where('contacts.data.0.properties_count', 2));
});

test('the users page includes the roles for the drawer form', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('dashboard.users.index'))
        ->assertInertia(fn ($page) => $page->has('roles', 2)->has('users', 1));
});

test('the shared props include the number of new inquiries for the menu', function () {
    $user = User::factory()->create();
    Inquiry::factory()->status(InquiryStatus::New)->count(3)->create();

    $this->actingAs($user)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('navCounts.new_inquiries', 3));
});

test('the login page shows a published property as showcase', function () {
    $property = Property::factory()->published()->create(['title' => 'Casona en venta en Barranco']);
    PropertyImage::factory()->cover()->create(['property_id' => $property->id, 'path' => 'https://example.com/casona.jpg']);

    $this->get(route('login'))
        ->assertInertia(fn ($page) => $page
            ->where('showcase.title', 'Casona en venta en Barranco')
            ->where('showcase.url', 'https://example.com/casona.jpg'));
});

test('the login page works without any published property', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('showcase', null));
});

test('validation and authentication messages are in spanish', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'incorrecta'])
        ->assertSessionHasErrors(['email' => 'El correo o la contraseña no son correctos.']);

    $this->actingAs(User::factory()->admin()->create())
        ->post(route('dashboard.users.store'), ['name' => '', 'email' => 'x@example.com', 'password' => 'secreto123', 'role' => 'admin'])
        ->assertSessionHasErrors(['name' => 'Nombre es obligatorio.']);
});

test('status and assignee changes confirm what changed in the toast', function () {
    $user = User::factory()->create(['name' => 'Lucía Ramos']);
    $inquiry = Inquiry::factory()->status(InquiryStatus::New)->create();
    $number = sprintf('#%06d', $inquiry->id);

    $this->actingAs($user)
        ->patch(route('dashboard.inquiries.update', $inquiry), ['status' => 'contacted'])
        ->assertInertiaFlash('toast.message', "Consulta {$number} movida a «Contactado».");

    $this->actingAs($user)
        ->patch(route('dashboard.inquiries.update', $inquiry), ['assigned_to' => $user->id])
        ->assertInertiaFlash('toast.message', "Consulta {$number} asignada a Lucía Ramos.");
});
