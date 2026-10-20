<?php

use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Models\Contact;
use App\Models\Inquiry;
use App\Models\User;

test('an inquiry can be added to the directory as a lead', function () {
    $user = User::factory()->assistant()->create();
    $inquiry = Inquiry::factory()->create([
        'name' => 'Carlos Pérez',
        'email' => 'Carlos@Email.com',
        'phone' => '987654321',
        'assigned_to' => $user->id,
    ]);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry))->assertRedirect();

    $contact = Contact::query()->firstOrFail();

    expect($contact->type)->toBe(ContactType::Lead)
        ->and($contact->status)->toBe(ContactStatus::Active)
        ->and($contact->name)->toBe('Carlos Pérez')
        ->and($contact->email)->toBe('carlos@email.com')
        ->and($contact->phone)->toBe('987654321')
        ->and($contact->source)->toBe('Portal web')
        ->and($contact->notes)->toContain($inquiry->property->code)
        ->and($contact->assigned_to)->toBe($user->id)
        ->and($contact->created_by)->toBe($user->id)
        ->and($inquiry->fresh()->contact_id)->toBe($contact->id);
});

test('the inquiry detail exposes the linked contact', function () {
    $user = User::factory()->create();
    $inquiry = Inquiry::factory()->create();

    $this->actingAs($user)->get(route('dashboard.inquiries.show', $inquiry))
        ->assertInertia(fn ($page) => $page->where('inquiry.contact', null));

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    $this->actingAs($user)->get(route('dashboard.inquiries.show', $inquiry))
        ->assertInertia(fn ($page) => $page
            ->where('inquiry.contact.name', $inquiry->name)
            ->where('inquiry.contact.type', 'lead'));
});

test('an existing contact with the same email is reused regardless of case', function () {
    $user = User::factory()->create();
    $existing = Contact::factory()->ofType(ContactType::Client)->create(['email' => 'cliente@example.com', 'phone' => '911111111']);
    $inquiry = Inquiry::factory()->create(['email' => 'CLIENTE@Example.com', 'phone' => '922222222']);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    expect(Contact::query()->count())->toBe(1)
        ->and($inquiry->fresh()->contact_id)->toBe($existing->id)
        ->and($existing->fresh()->type)->toBe(ContactType::Client);
});

test('an existing contact with the same phone is reused even with different formatting', function (string $stored, string $incoming) {
    $user = User::factory()->create();
    $existing = Contact::factory()->create(['email' => 'otro@example.com', 'phone' => $stored]);
    $inquiry = Inquiry::factory()->create(['email' => 'nuevo@example.com', 'phone' => $incoming]);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    expect(Contact::query()->count())->toBe(1)
        ->and($inquiry->fresh()->contact_id)->toBe($existing->id);
})->with([
    'spaces and country code' => ['+51 987 654 321', '987654321'],
    'dashes' => ['987-654-321', '+51987654321'],
    'parentheses' => ['(01) 987654321', '987 654 321'],
]);

test('the secondary phone also counts as a duplicate', function () {
    $user = User::factory()->create();
    $existing = Contact::factory()->create(['email' => 'otro@example.com', 'phone' => '911111111', 'secondary_phone' => '987654321']);
    $inquiry = Inquiry::factory()->create(['email' => 'nuevo@example.com', 'phone' => '987654321']);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    expect(Contact::query()->count())->toBe(1)
        ->and($inquiry->fresh()->contact_id)->toBe($existing->id);
});

test('different people are not treated as duplicates', function () {
    $user = User::factory()->create();
    Contact::factory()->create(['email' => 'otro@example.com', 'phone' => '911111111']);
    $inquiry = Inquiry::factory()->create(['email' => 'nuevo@example.com', 'phone' => '922222222']);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    expect(Contact::query()->count())->toBe(2);
});

test('deleted contacts are not considered duplicates', function () {
    $user = User::factory()->create();
    Contact::factory()->create(['email' => 'borrado@example.com', 'phone' => '911111111'])->delete();
    $inquiry = Inquiry::factory()->create(['email' => 'borrado@example.com', 'phone' => '911111111']);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    expect(Contact::query()->count())->toBe(1)
        ->and($inquiry->fresh()->contact_id)->not->toBeNull();
});

test('adding the same inquiry twice does not create another contact', function () {
    $user = User::factory()->create();
    $inquiry = Inquiry::factory()->create();

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));
    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    expect(Contact::query()->count())->toBe(1);
});

test('two inquiries from the same person share one contact', function () {
    $user = User::factory()->create();
    $first = Inquiry::factory()->create(['email' => 'repetido@example.com', 'phone' => '955555555']);
    $second = Inquiry::factory()->create(['email' => 'repetido@example.com', 'phone' => '955555555']);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $first));
    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $second));

    expect(Contact::query()->count())->toBe(1)
        ->and($second->fresh()->contact_id)->toBe($first->fresh()->contact_id);
});

test('an inactive assignee is not copied to the new lead', function () {
    $user = User::factory()->create();
    $inactive = User::factory()->inactive()->create();
    $inquiry = Inquiry::factory()->create(['assigned_to' => $inactive->id]);

    $this->actingAs($user)->post(route('dashboard.inquiries.contact.store', $inquiry));

    expect(Contact::query()->firstOrFail()->assigned_to)->toBeNull();
});

test('guests cannot add inquiries to the directory', function () {
    $inquiry = Inquiry::factory()->create();

    $this->post(route('dashboard.inquiries.contact.store', $inquiry))->assertRedirect(route('login'));

    expect(Contact::query()->count())->toBe(0);
});
