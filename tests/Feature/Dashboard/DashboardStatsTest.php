<?php

use App\Enums\CommercialStatus;
use App\Enums\InquiryStatus;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\User;

test('the admin dashboard shows the indicators of the whole agency', function () {
    $admin = User::factory()->admin()->create();

    Property::factory()->published()->count(2)->create();
    Property::factory()->draft()->create();
    Property::factory()->published()->create(['commercial_status' => CommercialStatus::Sold]);
    Property::factory()->published()->create(['commercial_status' => CommercialStatus::Rented]);

    // Cada consulta del factory crea además su propia propiedad publicada.
    Inquiry::factory()->status(InquiryStatus::New)->count(2)->create();
    Inquiry::factory()->status(InquiryStatus::InProgress)->create();
    Inquiry::factory()->status(InquiryStatus::Closed)->create();

    $this->actingAs($admin)->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('scope', 'all')
            ->where('stats.published', 4 + 4)
            ->where('stats.sold', 1)
            ->where('stats.rented', 1)
            ->where('stats.new_inquiries', 2)
            ->where('stats.pending_inquiries', 3)
            ->where('unassigned.total', 3)
            ->has('unassigned.items', 3)
            ->has('recentProperties')
            ->has('recentInquiries', 4));
});

test('the assistant dashboard only counts their own properties and inquiries', function () {
    $assistant = User::factory()->assistant()->create();
    $other = User::factory()->assistant()->create();

    Property::factory()->published()->count(2)->create(['created_by' => $assistant->id]);
    Property::factory()->published()->count(3)->create(['created_by' => $other->id]);

    Inquiry::factory()->status(InquiryStatus::New)->create(['assigned_to' => $assistant->id]);
    Inquiry::factory()->status(InquiryStatus::New)->create(['assigned_to' => $other->id]);
    Inquiry::factory()->status(InquiryStatus::New)->create(['assigned_to' => null]);

    $this->actingAs($assistant)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->where('scope', 'mine')
            ->where('stats.properties', 2)
            ->where('stats.new_inquiries', 1)
            ->has('recentInquiries', 1)
            ->has('recentProperties', 2)
            ->where('unassigned.total', 1));
});

test('an assistant can assign an unassigned inquiry to themselves', function () {
    $assistant = User::factory()->assistant()->create();
    $inquiry = Inquiry::factory()->create(['assigned_to' => null]);

    $this->actingAs($assistant)
        ->patch(route('dashboard.inquiries.update', $inquiry), ['assigned_to' => $assistant->id])
        ->assertRedirect();

    expect($inquiry->fresh()->assigned_to)->toBe($assistant->id);
});
