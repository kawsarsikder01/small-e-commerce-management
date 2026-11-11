<?php

use App\Models\Product;
use App\Models\User;

test('admin can view products catalog index', function () {
    $admin = User::factory()->admin()->create();
    Product::factory()->count(3)->create(['created_by' => $admin->id]);

    $response = $this->actingAs($admin)->get(route('admin.products.index'));

    $response->assertOk();
});

test('admin can create catalog product', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('admin.products.store'), [
        'name' => 'Flagship Smartphone',
        'price' => 799.99,
        'details' => 'Latest generation processor with AMOLED display.',
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.products.index'));
    $this->assertDatabaseHas('products', [
        'name' => 'Flagship Smartphone',
        'price' => 799.99,
        'created_by' => $admin->id,
    ]);
});

test('admin can update catalog product', function () {
    $admin = User::factory()->admin()->create();
    $product = Product::factory()->create([
        'created_by' => $admin->id,
        'price' => 100.00,
    ]);

    $response = $this->actingAs($admin)->put(route('admin.products.update', $product), [
        'name' => 'Updated Product Name',
        'price' => 125.50,
        'details' => 'Updated product specifications',
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.products.index'));
    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'name' => 'Updated Product Name',
        'price' => 125.50,
    ]);
});

test('admin can delete catalog product', function () {
    $admin = User::factory()->admin()->create();
    $product = Product::factory()->create(['created_by' => $admin->id]);

    $response = $this->actingAs($admin)->delete(route('admin.products.destroy', $product));

    $response->assertRedirect(route('admin.products.index'));
    $this->assertDatabaseMissing('products', [
        'id' => $product->id,
    ]);
});
