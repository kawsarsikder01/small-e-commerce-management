<?php

use App\Models\Product;
use App\Models\Shop;
use App\Models\ShopProduct;

test('public customer can view home page with active shops and products', function () {
    $shop = Shop::factory()->create(['name' => 'Top Gadgets', 'is_active' => true]);
    $product = Product::factory()->create(['is_active' => true]);
    ShopProduct::factory()->create([
        'shop_id' => $shop->id,
        'product_id' => $product->id,
        'is_active' => true,
    ]);

    $response = $this->get(route('home'));

    $response->assertOk();
});

test('public customer can view an active shop storefront', function () {
    $shop = Shop::factory()->create(['is_active' => true]);
    $product = Product::factory()->create(['is_active' => true]);
    ShopProduct::factory()->create([
        'shop_id' => $shop->id,
        'product_id' => $product->id,
        'is_active' => true,
    ]);

    $response = $this->get(route('shops.show', $shop));

    $response->assertOk();
});

test('inactive shop is not accessible to customers', function () {
    $shop = Shop::factory()->inactive()->create();

    $response = $this->get(route('shops.show', $shop));

    $response->assertNotFound();
});

test('public customer can view product details for an assigned active shop product', function () {
    $shop = Shop::factory()->create(['is_active' => true]);
    $product = Product::factory()->create(['is_active' => true]);
    $shopProduct = ShopProduct::factory()->create([
        'shop_id' => $shop->id,
        'product_id' => $product->id,
        'is_active' => true,
        'price' => 88.00,
    ]);

    $response = $this->get(route('product.show', ['shop' => $shop, 'product' => $product]));

    $response->assertOk();
});

test('unassigned product returns 404 on shop storefront', function () {
    $shop = Shop::factory()->create(['is_active' => true]);
    $unassignedProduct = Product::factory()->create(['is_active' => true]);

    $response = $this->get(route('product.show', ['shop' => $shop, 'product' => $unassignedProduct]));

    $response->assertNotFound();
});
