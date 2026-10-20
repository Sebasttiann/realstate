<?php

use App\Enums\InquiryStatus;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function inquiryPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Carlos Pérez',
        'phone' => '987654321',
        'email' => 'carlos@email.com',
        'message' => 'Hola, quisiera saber si todavía está disponible.',
    ], $overrides);
}

test('a visitor can send an inquiry that is linked to the property', function () {
    $property = Property::factory()->published()->create();

    $this->from('https://tuinmueble.com/propiedades/'.$property->slug)
        ->post(route('properties.inquiries.store', $property->slug), inquiryPayload())
        ->assertRedirect();

    $inquiry = Inquiry::query()->firstOrFail();

    expect($inquiry->property_id)->toBe($property->id)
        ->and($inquiry->status)->toBe(InquiryStatus::New)
        ->and($inquiry->name)->toBe('Carlos Pérez')
        ->and($inquiry->source_url)->toContain($property->slug)
        ->and($inquiry->ip_address)->not->toBeNull()
        ->and($inquiry->assigned_to)->toBeNull();
});

test('inquiries require a valid published property', function () {
    $draft = Property::factory()->draft()->create();

    $this->post(route('properties.inquiries.store', $draft->slug), inquiryPayload())->assertNotFound();
    $this->post(route('properties.inquiries.store', 'no-existe'), inquiryPayload())->assertNotFound();

    expect(Inquiry::query()->count())->toBe(0);
});

test('the property cannot be chosen by the visitor', function () {
    $property = Property::factory()->published()->create();
    $other = Property::factory()->published()->create();

    $this->post(route('properties.inquiries.store', $property->slug), inquiryPayload(['property_id' => $other->id]));

    expect(Inquiry::query()->firstOrFail()->property_id)->toBe($property->id);
});

test('inquiry data is validated', function () {
    $property = Property::factory()->published()->create();

    $this->post(route('properties.inquiries.store', $property->slug), [
        'name' => '',
        'phone' => 'abc',
        'email' => 'correo-invalido',
        'message' => 'corto',
    ])->assertSessionHasErrors(['name', 'phone', 'email', 'message']);

    expect(Inquiry::query()->count())->toBe(0);
});

test('the honeypot field blocks bots', function () {
    $property = Property::factory()->published()->create();

    $this->post(route('properties.inquiries.store', $property->slug), inquiryPayload(['website' => 'http://spam.test']))
        ->assertSessionHasErrors('website');

    expect(Inquiry::query()->count())->toBe(0);
});

test('the public inquiry form is rate limited', function () {
    $property = Property::factory()->published()->create();

    foreach (range(1, 3) as $attempt) {
        $this->post(route('properties.inquiries.store', $property->slug), inquiryPayload())->assertRedirect();
    }

    $this->post(route('properties.inquiries.store', $property->slug), inquiryPayload())->assertStatus(429);

    expect(Inquiry::query()->count())->toBe(3);
});

test('admins and assistants can view inquiries', function (string $state) {
    $user = User::factory()->{$state}()->create();
    $inquiry = Inquiry::factory()->create();

    $this->actingAs($user)->get(route('dashboard.inquiries.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('inquiries.data', 1));

    $this->actingAs($user)->get(route('dashboard.inquiries.show', $inquiry))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/inquiries/show')
            ->where('inquiry.property.id', $inquiry->property_id));
})->with(['admin', 'assistant']);

test('guests cannot view or modify inquiries', function () {
    $inquiry = Inquiry::factory()->create();

    $this->get(route('dashboard.inquiries.show', $inquiry))->assertRedirect(route('login'));
    $this->patch(route('dashboard.inquiries.update', $inquiry), ['status' => 'closed'])->assertRedirect(route('login'));
});

test('staff can change status, assign a responsible user and add notes', function () {
    $assistant = User::factory()->assistant()->create();
    $inquiry = Inquiry::factory()->create();

    $this->actingAs($assistant)
        ->patch(route('dashboard.inquiries.update', $inquiry), ['status' => 'contacted'])
        ->assertRedirect();
    expect($inquiry->fresh()->status)->toBe(InquiryStatus::Contacted);

    $this->actingAs($assistant)
        ->patch(route('dashboard.inquiries.update', $inquiry), ['assigned_to' => $assistant->id])
        ->assertRedirect();
    expect($inquiry->fresh()->assigned_to)->toBe($assistant->id)
        ->and($inquiry->fresh()->status)->toBe(InquiryStatus::Contacted);

    $this->actingAs($assistant)
        ->post(route('dashboard.inquiries.notes.store', $inquiry), ['note' => 'Llamé al cliente, vendrá el sábado.'])
        ->assertRedirect();

    expect($inquiry->notes)->toHaveCount(1)
        ->and($inquiry->notes->first()->user_id)->toBe($assistant->id);
});

test('invalid statuses and inactive responsible users are rejected', function () {
    $assistant = User::factory()->assistant()->create();
    $inactive = User::factory()->inactive()->create();
    $inquiry = Inquiry::factory()->create();

    $this->actingAs($assistant)->patch(route('dashboard.inquiries.update', $inquiry), ['status' => 'inventado'])
        ->assertSessionHasErrors('status');
    $this->actingAs($assistant)->patch(route('dashboard.inquiries.update', $inquiry), ['assigned_to' => $inactive->id])
        ->assertSessionHasErrors('assigned_to');
    $this->actingAs($assistant)->post(route('dashboard.inquiries.notes.store', $inquiry), ['note' => ''])
        ->assertSessionHasErrors('note');
});

test('inquiries can be searched and filtered by status and property', function () {
    $user = User::factory()->create();
    $property = Property::factory()->published()->create(['title' => 'Casa única en La Molina']);
    Inquiry::factory()->create(['property_id' => $property->id, 'name' => 'Lucía Torres']);
    Inquiry::factory()->status(InquiryStatus::Closed)->count(2)->create();

    $this->actingAs($user)->get(route('dashboard.inquiries.index', ['q' => 'Lucía']))
        ->assertInertia(fn ($page) => $page->has('inquiries.data', 1));
    $this->actingAs($user)->get(route('dashboard.inquiries.index', ['status' => 'closed']))
        ->assertInertia(fn ($page) => $page->has('inquiries.data', 2));
    $this->actingAs($user)->get(route('dashboard.inquiries.index', ['property' => 'única']))
        ->assertInertia(fn ($page) => $page->has('inquiries.data', 1));
});

test('the complete flow works from publishing a property to following up an inquiry', function () {
    Storage::fake('public');
    $admin = User::factory()->admin()->create();
    $assistant = User::factory()->assistant()->create();

    // 1-5. El administrador crea y publica una propiedad con fotografías.
    $this->actingAs($admin)->post(route('dashboard.properties.store'), propertyPayload([
        'publication_status' => 'published',
        'images' => [UploadedFile::fake()->image('sala.jpg'), UploadedFile::fake()->image('cocina.jpg')],
    ]))->assertRedirect();

    $property = Property::query()->firstOrFail();
    auth()->logout();

    // 6-8. Un visitante la encuentra y abre el detalle.
    $this->get(route('properties.index'))->assertInertia(fn ($page) => $page->where('properties.data.0.slug', $property->slug));
    $this->get(route('properties.show', $property->slug))->assertOk();

    // 9-13. Envía la consulta y queda asociada.
    $this->post(route('properties.inquiries.store', $property->slug), inquiryPayload())->assertRedirect();
    $inquiry = Inquiry::query()->firstOrFail();
    expect($inquiry->property_id)->toBe($property->id);

    // 14-17. El equipo la ve en el dashboard, con acceso a la propiedad.
    $this->actingAs($admin)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->where('stats.new_inquiries', 1)
            ->where('recentInquiries.0.property_title', $property->title));

    // El asistente la ve entre las consultas sin responsable para asignársela.
    $this->actingAs($assistant)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->where('unassigned.total', 1)
            ->where('unassigned.items.0.property_title', $property->title));

    $this->actingAs($assistant)->get(route('dashboard.inquiries.show', $inquiry))
        ->assertInertia(fn ($page) => $page->where('inquiry.property.code', $property->code));

    // 18-20. Cambia estado, asigna responsable y agrega nota.
    $this->actingAs($assistant)->patch(route('dashboard.inquiries.update', $inquiry), ['status' => 'contacted', 'assigned_to' => $assistant->id]);
    $this->actingAs($assistant)->post(route('dashboard.inquiries.notes.store', $inquiry), ['note' => 'Cliente contactado por teléfono.']);

    $inquiry->refresh();
    expect($inquiry->status)->toBe(InquiryStatus::Contacted)
        ->and($inquiry->assigned_to)->toBe($assistant->id)
        ->and($inquiry->notes)->toHaveCount(1);
});

test('an inquiry keeps its property even if the property gets deleted', function () {
    $admin = User::factory()->admin()->create();
    $inquiry = Inquiry::factory()->create();
    PropertyImage::factory()->create(['property_id' => $inquiry->property_id]);
    $inquiry->property->delete();

    $this->actingAs($admin)->get(route('dashboard.inquiries.show', $inquiry))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('inquiry.property.is_deleted', true));
});
