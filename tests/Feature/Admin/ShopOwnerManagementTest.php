<?php

use App\Models\Shop;
use App\Models\User;

test('admin can view shop owners list', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->shopOwner()->count(2)->create();

    $response = $this->actingAs($admin)->get(route('admin.shop-owners.index'));

    $response->assertOk();
});

test('admin can create a shop owner', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('admin.shop-owners.store'), [
        'name' => 'Sara Merchant',
        'email' => 'sara@example.com',
        'password' => 'secret1234',
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.shop-owners.index'));
    $this->assertDatabaseHas('users', [
        'email' => 'sara@example.com',
        'role' => 'shop_owner',
    ]);
});

test('admin can update a shop owner', function () {
    $admin = User::factory()->admin()->create();
    $shopOwner = User::factory()->shopOwner()->create(['name' => 'Original Name']);

    $response = $this->actingAs($admin)->put(route('admin.shop-owners.update', $shopOwner), [
        'name' => 'Updated Sara Name',
        'email' => $shopOwner->email,
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.shop-owners.index'));
    $this->assertDatabaseHas('users', [
        'id' => $shopOwner->id,
        'name' => 'Updated Sara Name',
    ]);
});

test('admin can delete a shop owner', function () {
    $admin = User::factory()->admin()->create();
    $shopOwner = User::factory()->shopOwner()->create();

    $response = $this->actingAs($admin)->delete(route('admin.shop-owners.destroy', $shopOwner));

    $response->assertRedirect(route('admin.shop-owners.index'));
    $this->assertDatabaseMissing('users', [
        'id' => $shopOwner->id,
    ]);
});

test('admin cannot delete their own account via shop owner endpoint', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->delete(route('admin.shop-owners.destroy', $admin));

    $response->assertNotFound();
});

test('admin can impersonate a shop owner and return to admin', function () {
    $admin = User::factory()->admin()->create();
    $owner = User::factory()->shopOwner()->create();
    Shop::factory()->create(['owner_id' => $owner->id]);

    $response = $this->actingAs($admin)->post(route('admin.impersonate', $owner));

    $response->assertRedirect(route('shop.products.index'));
    $this->assertAuthenticatedAs($owner);

    // Leave impersonation
    $leaveResponse = $this->post(route('leave-impersonation'));
    $leaveResponse->assertRedirect(route('admin.shop-owners.index'));
    $this->assertAuthenticatedAs($admin);
});
