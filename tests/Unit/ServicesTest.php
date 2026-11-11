<?php

use App\Http\Middleware\CheckRole;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Product;
use App\Models\ShopProduct;
use App\Models\User;
use App\Services\ShopProductService;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

beforeEach(function () {
    $app = require __DIR__.'/../../bootstrap/app.php';
    $app->make(Kernel::class)->bootstrap();
});

test('CheckRole middleware allows user with matching role', function () {
    $middleware = new CheckRole;

    $user = new User(['role' => 'admin', 'is_active' => true]);
    $request = Request::create('/admin/products');
    $request->setUserResolver(fn () => $user);

    $called = false;
    $response = $middleware->handle($request, function ($req) use (&$called) {
        $called = true;

        return new Response('OK');
    }, 'admin');

    expect($called)->toBeTrue()
        ->and($response->getContent())->toBe('OK');
});

test('CheckRole middleware blocks unauthorized user', function () {
    $middleware = new CheckRole;

    $user = new User(['role' => 'shop_owner']);
    $request = Request::create('/admin/products');
    $request->setUserResolver(fn () => $user);

    expect(fn () => $middleware->handle($request, fn ($req) => new Response('OK'), 'admin'))
        ->toThrow(HttpException::class);
});

test('Product model has expected attributes and casts', function () {
    $product = new Product([
        'name' => 'Sample Product',
        'price' => 50.00,
        'details' => 'Sample details',
        'is_active' => true,
    ]);

    expect($product->price)->toBe(50.00)
        ->and($product->is_active)->toBeTrue()
        ->and($product->name)->toBe('Sample Product');
});

test('ShopProduct model has effective details and thumbnail fallbacks', function () {
    $product = new Product([
        'name' => 'Base Product',
        'price' => 20.00,
        'details' => 'Catalog details',
        'thumbnail' => 'products/base.jpg',
    ]);

    $shopProduct = new ShopProduct([
        'shop_id' => 1,
        'product_id' => 1,
        'price' => 25.00,
        'details' => null, // empty, should fallback
        'thumbnail' => null, // empty, should fallback
    ]);
    $shopProduct->setRelation('product', $product);

    expect($shopProduct->effective_details)->toBe('Catalog details')
        ->and($shopProduct->effective_thumbnail)->toBe('products/base.jpg')
        ->and($shopProduct->price)->toBe(25.00);

    // If shop overrides details and thumbnail
    $shopProductCustom = new ShopProduct([
        'shop_id' => 1,
        'product_id' => 1,
        'price' => 30.00,
        'details' => 'Shop customized details',
        'thumbnail' => 'shop_products/custom.jpg',
    ]);
    $shopProductCustom->setRelation('product', $product);

    expect($shopProductCustom->effective_details)->toBe('Shop customized details')
        ->and($shopProductCustom->effective_thumbnail)->toBe('shop_products/custom.jpg');
});

test('ShopProduct model has effective name fallbacks', function () {
    $product = new Product([
        'name' => 'Base Catalog Name',
        'price' => 20.00,
    ]);

    $shopProduct = new ShopProduct([
        'shop_id' => 1,
        'product_id' => 1,
        'price' => 20.00,
        'name' => null,
    ]);
    $shopProduct->setRelation('product', $product);

    expect($shopProduct->effective_name)->toBe('Base Catalog Name');

    $shopProductCustom = new ShopProduct([
        'shop_id' => 1,
        'product_id' => 1,
        'price' => 25.00,
        'name' => 'Custom Shop Name',
    ]);
    $shopProductCustom->setRelation('product', $product);

    expect($shopProductCustom->effective_name)->toBe('Custom Shop Name');
});

test('User model has helper methods', function () {
    $admin = new User(['role' => 'admin']);
    $shopOwner = new User(['role' => 'shop_owner']);

    expect($admin->isAdmin())->toBeTrue()
        ->and($admin->isShopOwner())->toBeFalse()
        ->and($shopOwner->isShopOwner())->toBeTrue()
        ->and($shopOwner->isAdmin())->toBeFalse();
});

test('ShopProductService calculateAdjustedPrice handles all pricing strategies', function () {
    $service = app(ShopProductService::class);

    // 1. Default (no change)
    expect($service->calculateAdjustedPrice(100.00, 'default'))->toBe(100.00);

    // 2. Percentage increase (+15%)
    expect($service->calculateAdjustedPrice(100.00, 'percentage_increase', 15))->toBe(115.00);

    // 3. Percentage decrease (-20%)
    expect($service->calculateAdjustedPrice(100.00, 'percentage_decrease', 20))->toBe(80.00);

    // 4. Fixed increase (+$12.50)
    expect($service->calculateAdjustedPrice(100.00, 'fixed_increase', 12.50))->toBe(112.50);

    // 5. Fixed decrease (-$15.00)
    expect($service->calculateAdjustedPrice(100.00, 'fixed_decrease', 15.00))->toBe(85.00);

    // 6. Floor protection: cannot be <= 0
    expect($service->calculateAdjustedPrice(10.00, 'fixed_decrease', 50.00))->toBe(0.01)
        ->and($service->calculateAdjustedPrice(10.00, 'percentage_decrease', 150.00))->toBe(0.01);
});

test('HandleInertiaRequests shares currency_symbol from basic config', function () {
    $middleware = new HandleInertiaRequests;
    $request = Request::create('/');
    $request->setLaravelSession(app('session')->driver('array'));

    $shared = $middleware->share($request);

    expect($shared)->toHaveKey('currency_symbol')
        ->and($shared['currency_symbol'])->toBe(config('basic.currency_symbol', '৳'));
});
