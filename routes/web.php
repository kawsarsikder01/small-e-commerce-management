<?php

use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\ShopController as AdminShopController;
use App\Http\Controllers\Admin\ShopOwnerController as AdminShopOwnerController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\Shop\ShopProductController;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| 1. Customer View Routes (Public)
|--------------------------------------------------------------------------
*/
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/shops/{shop:slug}', [HomeController::class, 'shop'])->name('shops.show');
Route::get('/shops/{shop:slug}/products/{product:slug}', [HomeController::class, 'show'])->name('product.show');

/*
|--------------------------------------------------------------------------
| 2. Admin Panel Routes (Auth & Role: admin)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::resource('shops', AdminShopController::class);
        Route::resource('products', AdminProductController::class);
        Route::resource('shop-owners', AdminShopOwnerController::class);
        Route::post('impersonate/{user}', function (User $user) {
            if ($user->role !== 'shop_owner' || ! $user->is_active) {
                abort(403, 'Can only impersonate active shop owners.');
            }
            session()->put('impersonated_by_admin', Auth::id());
            Auth::login($user);

            return redirect()->route('shop.products.index')->with('success', "Logged in as {$user->name}.");
        })->name('impersonate');
    });

Route::middleware(['auth'])->post('leave-impersonation', function () {
    $adminId = session()->pull('impersonated_by_admin');
    if ($adminId) {
        $admin = User::find($adminId);
        if ($admin instanceof User && $admin->role === 'admin' && $admin->is_active) {
            Auth::login($admin);

            return redirect()->route('admin.shop-owners.index')->with('success', 'Returned to admin account.');
        }
    }

    return redirect()->route('home');
})->name('leave-impersonation');

/*
|--------------------------------------------------------------------------
| 3. Shop Owner Routes (Auth, Role: shop_owner, SetShopContext)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'role:shop_owner', 'shop.context'])
    ->prefix('shop')
    ->name('shop.')
    ->group(function () {
        // Browse Shared Catalog & Add to Shop
        Route::get('catalog', [ShopProductController::class, 'catalog'])->name('catalog.index');
        Route::post('catalog/add', [ShopProductController::class, 'addFromCatalog'])->name('catalog.add');
        Route::post('catalog/bulk-add', [ShopProductController::class, 'bulkAddFromCatalog'])->name('catalog.bulk-add');

        // Manage Shop's Product Listings
        Route::get('products', [ShopProductController::class, 'index'])->name('products.index');
        Route::get('products/create', [ShopProductController::class, 'create'])->name('products.create');
        Route::post('products', [ShopProductController::class, 'store'])->name('products.store');
        Route::get('products/{shopProduct}/edit', [ShopProductController::class, 'edit'])->name('products.edit');
        Route::match(['put', 'patch'], 'products/{shopProduct}', [ShopProductController::class, 'update'])->name('products.update');
        Route::delete('products/{shopProduct}', [ShopProductController::class, 'destroy'])->name('products.destroy');
    });

/*
|--------------------------------------------------------------------------
| 4. Authenticated Common Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        $user = Auth::user();

        if ($user && $user->role === 'admin') {
            return redirect()->route('admin.products.index');
        }

        if ($user && $user->role === 'shop_owner') {
            return redirect()->route('shop.products.index');
        }

        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
