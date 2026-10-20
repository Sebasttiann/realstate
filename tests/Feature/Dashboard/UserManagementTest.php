<?php

use App\Enums\UserRole;
use App\Models\User;

test('admin can list and create users', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('dashboard.users.index'))->assertOk();

    $this->actingAs($admin)->post(route('dashboard.users.store'), [
        'name' => 'Nueva Asistente',
        'email' => 'nueva@tuinmueble.com',
        'password' => 'password-segura-123',
        'role' => 'assistant',
        'is_active' => true,
    ])->assertRedirect(route('dashboard.users.index'));

    $created = User::query()->where('email', 'nueva@tuinmueble.com')->firstOrFail();

    expect($created->role)->toBe(UserRole::Assistant)
        ->and($created->is_active)->toBeTrue()
        ->and($created->email_verified_at)->not->toBeNull();
});

test('admin can change a role and deactivate another user', function () {
    $admin = User::factory()->admin()->create();
    $assistant = User::factory()->assistant()->create();

    $this->actingAs($admin)->put(route('dashboard.users.update', $assistant), [
        'name' => $assistant->name,
        'email' => $assistant->email,
        'role' => 'admin',
        'is_active' => true,
    ])->assertRedirect(route('dashboard.users.index'));

    expect($assistant->fresh()->role)->toBe(UserRole::Admin);

    $this->actingAs($admin)->patch(route('dashboard.users.toggle', $assistant))->assertRedirect();

    expect($assistant->fresh()->is_active)->toBeFalse();
});

test('admin cannot deactivate or demote themselves', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->patch(route('dashboard.users.toggle', $admin))->assertForbidden();

    $this->actingAs($admin)->put(route('dashboard.users.update', $admin), [
        'name' => $admin->name,
        'email' => $admin->email,
        'role' => 'assistant',
        'is_active' => true,
    ])->assertSessionHasErrors('role');

    expect($admin->fresh()->role)->toBe(UserRole::Admin);
});

test('assistant cannot manage users', function () {
    $assistant = User::factory()->assistant()->create();
    $other = User::factory()->assistant()->create();

    $this->actingAs($assistant)->get(route('dashboard.users.index'))->assertForbidden();
    $this->actingAs($assistant)->get(route('dashboard.users.create'))->assertForbidden();
    $this->actingAs($assistant)->post(route('dashboard.users.store'), [
        'name' => 'X',
        'email' => 'x@example.com',
        'password' => 'password-segura-123',
        'role' => 'admin',
    ])->assertForbidden();
    $this->actingAs($assistant)->patch(route('dashboard.users.toggle', $other))->assertForbidden();
});

test('user creation validates the data', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post(route('dashboard.users.store'), [
        'name' => '',
        'email' => 'no-es-un-correo',
        'password' => '',
        'role' => 'superuser',
    ])->assertSessionHasErrors(['name', 'email', 'password', 'role']);
});
