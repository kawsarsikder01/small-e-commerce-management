<?php

use App\Models\Shop;
use App\Models\User;

test('admin can view shops index page', function () {
    $admin = User::factory()->admin()->create();
    Shop::factory()->count(2)->create();

    $response = $this->actingAs($admin)->get(route('admin.shops.index'));

    $response->assertOk();
});

test('admin can create a shop with an existing merchant', function () {
    $admin = User::factory()->admin()->create();
    $merchant = User::factory()->shopOwner()->create();

    $response = $this->actingAs($admin)->post(route('admin.shops.store'), [
        'name' => 'Elite Tech Store',
        'owner_id' => $merchant->id,
        'description' => 'A premier store for gadgets',
        'currency_decimals' => 2,
        'currency_symbol_position' => 'left',
        'has_space_between_price_and_symbol' => false,
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.shops.index'));
    $this->assertDatabaseHas('shops', [
        'name' => 'Elite Tech Store',
        'owner_id' => $merchant->id,
    ]);
});

test('admin can create a shop with a newly created owner', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('admin.shops.store'), [
        'name' => 'Brand New Shop',
        'create_new_owner' => true,
        'owner_name' => 'New Merchant',
        'owner_email' => 'newmerchant@example.com',
        'owner_password' => 'secret12345',
        'description' => 'Fresh shop',
        'currency_decimals' => 2,
        'currency_symbol_position' => 'left',
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.shops.index'));
    $this->assertDatabaseHas('users', [
        'email' => 'newmerchant@example.com',
        'role' => 'shop_owner',
    ]);
    $this->assertDatabaseHas('shops', [
        'name' => 'Brand New Shop',
    ]);
});

test('non-admin cannot access admin shops index', function () {
    $merchant = User::factory()->shopOwner()->create();

    $response = $this->actingAs($merchant)->get(route('admin.shops.index'));

    $response->assertForbidden();
});
