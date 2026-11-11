<?php

namespace App\Http\Controllers;

use App\Context\ShopContext;
use App\Models\Product;
use App\Models\Shop;
use App\Models\ShopProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __construct(
        protected ShopContext $shopContext
    ) {}

    /**
     * Customer view: Browse active shops and shop-assigned products.
     * Note: Products that are not assigned to any shop MUST NOT be visible to customers.
     */
    public function index(Request $request): Response|JsonResponse
    {
        $shops = Shop::query()
            ->where('is_active', true)
            ->with('owner:id,name')
            ->withCount([
                'shopProducts' => fn ($q) => $q->where('is_active', true),
            ])
            ->get();

        // Featured products from active shops only
        $featuredProducts = ShopProduct::query()
            ->where('is_active', true)
            ->whereHas('shop', fn ($q) => $q->where('is_active', true))
            ->whereHas('product', fn ($q) => $q->where('is_active', true))
            ->with(['shop:id,name,slug,currency_decimals,currency_symbol_position,has_space_between_price_and_symbol', 'product:id,name,slug'])
            ->latest('id')
            ->take(8)
            ->get();

        if ($request->wantsJson()) {
            return response()->json([
                'shops' => $shops,
                'featured_products' => $featuredProducts,
            ]);
        }

        return Inertia::render('welcome', [
            'shops' => $shops,
            'featuredProducts' => $featuredProducts,
        ]);
    }

    /**
     * Customer view: Storefront of a specific shop.
     * Only displays products assigned to this shop.
     */
    public function shop(Request $request, Shop $shop): Response|JsonResponse
    {
        if (! $shop->is_active) {
            abort(404, 'Shop not found or inactive.');
        }

        $this->shopContext->set($shop);

        $shopProducts = ShopProduct::query()
            ->where('shop_id', $shop->id)
            ->where('is_active', true)
            ->whereHas('product', fn ($q) => $q->where('is_active', true))
            ->with(['product:id,name,slug,thumbnail,details', 'shop'])
            ->latest('id')
            ->paginate(12);

        if ($request->wantsJson()) {
            return response()->json([
                'shop' => $shop,
                'products' => $shopProducts,
            ]);
        }

        return Inertia::render('customer/shop', [
            'shop' => $shop,
            'products' => $shopProducts,
        ]);
    }

    /**
     * Customer view: Display shop-specific product details.
     * Strictly verifies that the product is assigned and active in the shop.
     */
    public function show(Request $request, Shop $shop, Product $product): Response|JsonResponse
    {
        if (! $shop->is_active || ! $product->is_active) {
            abort(404, 'Product not found or inactive.');
        }

        // Product MUST be assigned to this shop
        $shopProduct = ShopProduct::query()
            ->where('shop_id', $shop->id)
            ->where('product_id', $product->id)
            ->where('is_active', true)
            ->with(['product', 'shop'])
            ->first();

        if (! $shopProduct) {
            abort(404, 'This product is not available in this shop.');
        }

        $this->shopContext->set($shop);

        if ($request->wantsJson()) {
            return response()->json([
                'shop' => $shop,
                'product' => $product,
                'shop_product' => $shopProduct,
                'effective_price' => $shopProduct->formatted_price,
                'effective_thumbnail' => $shopProduct->formatted_thumbnail,
                'effective_details' => $shopProduct->effective_details,
            ]);
        }

        return Inertia::render('customer/product-show', [
            'shop' => $shop,
            'product' => $product,
            'shopProduct' => $shopProduct,
        ]);
    }
}
