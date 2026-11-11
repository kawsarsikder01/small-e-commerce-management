<?php

use App\DTOs\ProductDTO;
use App\DTOs\ShopDTO;
use App\DTOs\ShopProductDTO;
use App\DTOs\UserDTO;
use App\Models\Product;
use App\Models\Shop;
use App\Models\ShopProduct;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;

test('ProductDTO can be instantiated and converted to array', function () {
    $dto = new ProductDTO(
        name: 'Test Product',
        price: 99.99,
        details: 'Product details',
        thumbnail: 'products/sample.jpg',
        createdBy: 1,
        shopId: 2,
        isActive: true,
        slug: 'test-product',
        id: 10,
    );

    expect($dto->name)->toBe('Test Product')
        ->and($dto->price)->toBe(99.99)
        ->and($dto->details)->toBe('Product details')
        ->and($dto->thumbnail)->toBe('products/sample.jpg')
        ->and($dto->createdBy)->toBe(1)
        ->and($dto->shopId)->toBe(2)
        ->and($dto->isActive)->toBeTrue()
        ->and($dto->slug)->toBe('test-product')
        ->and($dto->id)->toBe(10);

    $array = $dto->toArray();
    expect($array)->toBe([
        'name' => 'Test Product',
        'price' => 99.99,
        'details' => 'Product details',
        'created_by' => 1,
        'is_active' => true,
        'slug' => 'test-product',
        'thumbnail' => 'products/sample.jpg',
    ]);
});

test('ProductDTO can be created from request and model', function () {
    $request = Request::create('/products', 'POST', [
        'name' => 'From Request',
        'price' => '49.50',
        'details' => 'Some details',
        'is_active' => '1',
    ]);
    $file = UploadedFile::fake()->image('thumb.png');
    $request->files->set('thumbnail', $file);

    $dto = ProductDTO::fromRequest($request, shopId: 5);
    expect($dto->name)->toBe('From Request')
        ->and($dto->price)->toBe(49.50)
        ->and($dto->details)->toBe('Some details')
        ->and($dto->shopId)->toBe(5)
        ->and($dto->thumbnail)->toBe($file);

    $product = new Product([
        'name' => 'Model Product',
        'slug' => 'model-product',
        'price' => 120.00,
        'details' => 'Details',
        'thumbnail' => 'path/thumb.jpg',
        'created_by' => 3,
        'is_active' => true,
    ]);
    $product->id = 7;

    $modelDto = ProductDTO::fromModel($product, shopId: 5);
    expect($modelDto->name)->toBe('Model Product')
        ->and($modelDto->price)->toBe(120.00)
        ->and($modelDto->id)->toBe(7)
        ->and($modelDto->shopId)->toBe(5);
});

test('ShopDTO can be instantiated, created from request, and converted to array', function () {
    $request = Request::create('/shops', 'POST', [
        'name' => 'My Awesome Shop',
        'owner_id' => '2',
        'slug' => 'my-awesome-shop',
        'description' => 'Best shop ever',
        'currency_decimals' => '2',
        'currency_symbol_position' => 'left',
        'has_space_between_price_and_symbol' => '1',
        'is_active' => '1',
    ]);

    $dto = ShopDTO::fromRequest($request);

    expect($dto->name)->toBe('My Awesome Shop')
        ->and($dto->ownerId)->toBe(2)
        ->and($dto->slug)->toBe('my-awesome-shop')
        ->and($dto->currencyDecimals)->toBe(2)
        ->and($dto->currencySymbolPosition)->toBe('left')
        ->and($dto->hasSpaceBetweenPriceAndSymbol)->toBeTrue()
        ->and($dto->isActive)->toBeTrue();

    $shop = new Shop([
        'owner_id' => 2,
        'name' => 'Shop Model',
        'slug' => 'shop-model',
        'description' => 'Desc',
        'logo' => 'shops/logo.png',
        'currency_decimals' => 3,
        'currency_symbol_position' => 'right',
        'has_space_between_price_and_symbol' => false,
        'is_active' => true,
    ]);
    $shop->id = 4;

    $modelDto = ShopDTO::fromModel($shop);
    expect($modelDto->name)->toBe('Shop Model')
        ->and($modelDto->logo)->toBe('shops/logo.png')
        ->and($modelDto->id)->toBe(4);

    $array = $modelDto->toArray();
    expect($array['name'])->toBe('Shop Model')
        ->and($array['logo'])->toBe('shops/logo.png')
        ->and($array['owner_id'])->toBe(2);
});

test('ShopProductDTO can be instantiated, created from request, and converted to array', function () {
    $request = Request::create('/shop-products', 'POST', [
        'shop_id' => '1',
        'product_id' => '2',
        'price' => '15.99',
        'details' => 'Custom shop details',
        'is_active' => '1',
    ]);

    $dto = ShopProductDTO::fromRequest($request);

    expect($dto->shopId)->toBe(1)
        ->and($dto->productId)->toBe(2)
        ->and($dto->price)->toBe(15.99)
        ->and($dto->details)->toBe('Custom shop details')
        ->and($dto->isActive)->toBeTrue();

    $shopProduct = new ShopProduct([
        'shop_id' => 1,
        'product_id' => 2,
        'price' => 15.99,
        'details' => 'Custom details',
        'thumbnail' => 'shop-products/thumb.png',
        'is_active' => true,
    ]);
    $shopProduct->id = 8;

    $modelDto = ShopProductDTO::fromModel($shopProduct);
    expect($modelDto->shopId)->toBe(1)
        ->and($modelDto->productId)->toBe(2)
        ->and($modelDto->thumbnail)->toBe('shop-products/thumb.png')
        ->and($modelDto->id)->toBe(8);

    $array = $modelDto->toArray();
    expect($array['shop_id'])->toBe(1)
        ->and($array['product_id'])->toBe(2)
        ->and($array['price'])->toBe(15.99)
        ->and($array['thumbnail'])->toBe('shop-products/thumb.png');
});

test('UserDTO can be instantiated, created from request and model, and converted to array', function () {
    $request = Request::create('/users', 'POST', [
        'name' => 'John Doe',
        'email' => 'john@example.com',
        'password' => 'secret123',
        'role' => 'shop_owner',
        'is_active' => '1',
    ]);

    $dto = UserDTO::fromRequest($request);

    expect($dto->name)->toBe('John Doe')
        ->and($dto->email)->toBe('john@example.com')
        ->and($dto->password)->toBe('secret123')
        ->and($dto->role)->toBe('shop_owner')
        ->and($dto->isActive)->toBeTrue();

    $now = Carbon::now();
    $user = new User;
    $user->setRawAttributes([
        'id' => 1,
        'name' => 'Jane Admin',
        'email' => 'admin@example.com',
        'role' => 'admin',
        'is_active' => true,
        'email_verified_at' => $now,
    ], true);

    $modelDto = UserDTO::fromModel($user);
    expect($modelDto->name)->toBe('Jane Admin')
        ->and($modelDto->email)->toBe('admin@example.com')
        ->and($modelDto->role)->toBe('admin')
        ->and($modelDto->password)->toBeNull()
        ->and($modelDto->emailVerifiedAt->toDateTimeString())->toBe($now->toDateTimeString())
        ->and($modelDto->id)->toBe(1);

    $array = $modelDto->toArray();
    expect($array['name'])->toBe('Jane Admin')
        ->and($array['email'])->toBe('admin@example.com')
        ->and($array['role'])->toBe('admin')
        ->and(isset($array['password']))->toBeFalse()
        ->and($array['email_verified_at']->toDateTimeString())->toBe($now->toDateTimeString());
});
