<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated admin is redirected to admin product catalog', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);

    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('admin.products.index'));
});

test('authenticated shop owner is redirected to shop products', function () {
    $shopOwner = User::factory()->shopOwner()->create();
    $this->actingAs($shopOwner);

    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('shop.products.index'));
});
