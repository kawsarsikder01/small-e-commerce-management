<?php

use App\Models\Product;
use App\Models\Shop;
use App\Models\ShopProduct;
use App\Models\User;

test('shop owner can view their shop products', function () {
    $owner = User::factory()->shopOwner()->create();
    $shop = Shop::factory()->create(['owner_id' => $owner->id]);
    ShopProduct::factory()->count(2)->create(['shop_id' => $shop->id]);

    $response = $this->actingAs($owner)->get(route('shop.products.index'));

    $response->assertOk();
});

test('shop owner can browse shared catalog', function () {
    $owner = User::factory()->shopOwner()->create();
    Shop::factory()->create(['owner_id' => $owner->id]);
    Product::factory()->count(3)->create();

    $response = $this->actingAs($owner)->get(route('shop.catalog.index'));

    $response->assertOk();
});

test('shop owner can import product from catalog', function () {
    $owner = User::factory()->shopOwner()->create();
    $shop = Shop::factory()->create(['owner_id' => $owner->id]);
    $product = Product::factory()->create(['price' => 50.00]);

    $response = $this->actingAs($owner)->post(route('shop.catalog.add'), [
        'product_id' => $product->id,
        'name' => 'Custom Shop Name',
        'price' => 55.00,
        'details' => 'Custom warranty details',
    ]);

    $response->assertRedirect(route('shop.products.index'));
    $this->assertDatabaseHas('shop_products', [
        'shop_id' => $shop->id,
        'product_id' => $product->id,
        'name' => 'Custom Shop Name',
        'price' => 55.00,
    ]);
});

test('shop owner can bulk add products from catalog with percentage markup', function () {
    $owner = User::factory()->shopOwner()->create();
    $shop = Shop::factory()->create(['owner_id' => $owner->id]);
    $p1 = Product::factory()->create(['price' => 100.00]);
    $p2 = Product::factory()->create(['price' => 200.00]);

    $response = $this->actingAs($owner)->post(route('shop.catalog.bulk-add'), [
        'product_ids' => [$p1->id, $p2->id],
        'pricing_type' => 'percentage_increase',
        'adjustment_value' => 10, // +10%
        'is_active' => true,
    ]);

    $response->assertRedirect(route('shop.products.index'));
    $this->assertDatabaseHas('shop_products', [
        'shop_id' => $shop->id,
        'product_id' => $p1->id,
        'price' => 110.00,
    ]);
    $this->assertDatabaseHas('shop_products', [
        'shop_id' => $shop->id,
        'product_id' => $p2->id,
        'price' => 220.00,
    ]);
});

test('shop owner can update their shop product', function () {
    $owner = User::factory()->shopOwner()->create();
    $shop = Shop::factory()->create(['owner_id' => $owner->id]);
    $shopProduct = ShopProduct::factory()->create(['shop_id' => $shop->id, 'price' => 50.00]);

    $response = $this->actingAs($owner)->put(route('shop.products.update', $shopProduct), [
        'name' => 'Revised Store Name',
        'price' => 62.00,
        'details' => 'Revised details',
        'is_active' => true,
    ]);

    $response->assertRedirect(route('shop.products.index'));
    $this->assertDatabaseHas('shop_products', [
        'id' => $shopProduct->id,
        'name' => 'Revised Store Name',
        'price' => 62.00,
    ]);
});

test('shop owner cannot update another shops product', function () {
    $owner1 = User::factory()->shopOwner()->create();
    Shop::factory()->create(['owner_id' => $owner1->id]);

    $owner2 = User::factory()->shopOwner()->create();
    $shop2 = Shop::factory()->create(['owner_id' => $owner2->id]);
    $shopProduct2 = ShopProduct::factory()->create(['shop_id' => $shop2->id]);

    $response = $this->actingAs($owner1)->put(route('shop.products.update', $shopProduct2), [
        'name' => 'Hacked Name',
        'price' => 1.00,
    ]);

    $response->assertForbidden();
});

test('shop owner can remove product from their shop', function () {
    $owner = User::factory()->shopOwner()->create();
    $shop = Shop::factory()->create(['owner_id' => $owner->id]);
    $shopProduct = ShopProduct::factory()->create(['shop_id' => $shop->id]);

    $response = $this->actingAs($owner)->delete(route('shop.products.destroy', $shopProduct));

    $response->assertRedirect(route('shop.products.index'));
    $this->assertDatabaseMissing('shop_products', [
        'id' => $shopProduct->id,
    ]);
});
