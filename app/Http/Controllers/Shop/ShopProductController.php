<?php

namespace App\Http\Controllers\Shop;

use App\Context\ShopContext;
use App\DTOs\ProductDTO;
use App\DTOs\ShopProductDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\AddFromCatalogRequest;
use App\Http\Requests\BulkAddFromCatalogRequest;
use App\Http\Requests\ProductRequest;
use App\Http\Requests\ShopProductRequest;
use App\Models\Product;
use App\Models\Shop;
use App\Models\ShopProduct;
use App\Services\ShopProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ShopProductController extends Controller
{
    public function __construct(
        protected ShopProductService $shopProductService,
        protected ShopContext $shopContext
    ) {}

    /**
     * Get the active shop from ShopContext (guaranteed and validated by SetShopContext middleware).
     */
    protected function currentShop(): Shop
    {
        /** @var Shop $shop */
        $shop = $this->shopContext->shop;

        return $shop;
    }

    /**
     * List products currently assigned to the shop.
     */
    public function index(Request $request): Response|JsonResponse
    {
        $shop = $this->currentShop();
        $products = $this->shopProductService->getShopProducts($shop->id, $request->all());

        if ($request->wantsJson()) {
            return response()->json([
                'shop' => $shop,
                'products' => $products,
            ]);
        }

        return Inertia::render('shop/products/index', [
            'shop' => $shop,
            'products' => $products,
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    /**
     * Browse the shared product catalog.
     */
    public function catalog(Request $request): Response|JsonResponse
    {
        $shop = $this->currentShop();
        $catalog = $this->shopProductService->getCatalogAvailableForShop($shop->id, $request->all());

        $existingProductIds = ShopProduct::where('shop_id', $shop->id)->pluck('product_id')->toArray();
        $availableCount = Product::where('is_active', true)
            ->whereNotIn('id', $existingProductIds)
            ->count();

        if ($request->wantsJson()) {
            return response()->json([
                'shop' => $shop,
                'catalog' => $catalog,
                'available_count' => $availableCount,
            ]);
        }

        return Inertia::render('shop/catalog/index', [
            'shop' => $shop,
            'catalog' => $catalog,
            'available_count' => $availableCount,
            'filters' => $request->only(['search', 'exclude_added', 'status']),
        ]);
    }

    /**
     * Add an existing product from shared catalog to the shop.
     */
    public function addFromCatalog(AddFromCatalogRequest $request): RedirectResponse|JsonResponse
    {
        $shop = $this->currentShop();
        $productId = (int) $request->validated('product_id');

        if (ShopProduct::where('shop_id', $shop->id)->where('product_id', $productId)->exists()) {
            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'This product is already imported into your shop.',
                ], 422);
            }

            return back()->with('error', 'This product is already imported into your shop.');
        }

        $shopProduct = $this->shopProductService->addProductFromCatalog(
            shopId: $shop->id,
            productId: $productId,
            customName: $request->validated('name'),
            customPrice: $request->filled('price') ? (float) $request->validated('price') : null,
            customDetails: $request->validated('details'),
            customThumbnail: $request->file('thumbnail'),
            isActive: (bool) $request->boolean('is_active', true)
        );

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Product added to your shop successfully.',
                'shop_product' => $shopProduct,
            ], 201);
        }

        return redirect()->route('shop.products.index')->with('success', 'Product added to your shop successfully.');
    }

    /**
     * Bulk add products from shared catalog to the shop with pricing adjustment.
     */
    public function bulkAddFromCatalog(BulkAddFromCatalogRequest $request): RedirectResponse|JsonResponse
    {
        $shop = $this->currentShop();

        $productIds = (array) $request->validated('product_ids', []);

        if ($request->input('scope') === 'all_available') {
            $existingProductIds = ShopProduct::where('shop_id', $shop->id)->pluck('product_id')->toArray();
            $productIds = Product::where('is_active', true)
                ->whereNotIn('id', $existingProductIds)
                ->pluck('id')
                ->toArray();
        }

        if (empty($productIds)) {
            return back()->with('error', 'No products available or selected to add.');
        }

        $count = $this->shopProductService->bulkAddProductsFromCatalog(
            shopId: $shop->id,
            productIds: array_map('intval', $productIds),
            pricingType: (string) $request->validated('pricing_type', 'default'),
            adjustmentValue: (float) $request->validated('adjustment_value', 0.0),
            isActive: (bool) $request->boolean('is_active', true)
        );

        if ($count === 0) {
            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'The selected products are already imported into your shop.',
                    'count' => 0,
                ], 422);
            }

            return back()->with('error', 'The selected products are already imported into your shop.');
        }

        if ($request->wantsJson()) {
            return response()->json([
                'message' => "Successfully added {$count} products to {$shop->name}.",
                'count' => $count,
            ]);
        }

        return redirect()->route('shop.products.index')->with(
            'success',
            "Successfully added {$count} products to {$shop->name}!"
        );
    }

    /**
     * Form to create a new product (goes into shared catalog + listed in shop).
     */
    public function create(): Response
    {
        $shop = $this->currentShop();

        return Inertia::render('shop/products/create', [
            'shop' => $shop,
        ]);
    }

    /**
     * Store newly created product: adds to shared catalog AND attaches to shop.
     */
    public function store(ProductRequest $request): RedirectResponse|JsonResponse
    {
        $shop = $this->currentShop();
        $dto = ProductDTO::fromRequest($request, shopId: $shop->id);

        $shopProduct = $this->shopProductService->createProductAndAddToShop(
            shopId: $shop->id,
            dto: $dto,
            shopPrice: $dto->price,
            shopDetails: $dto->details,
            shopThumbnail: $dto->thumbnail
        );

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Product created in catalog and added to your shop.',
                'shop_product' => $shopProduct,
            ], 201);
        }

        return redirect()->route('shop.products.index')->with('success', 'Product created in shared catalog and added to your shop.');
    }

    /**
     * Form to edit shop-specific product details.
     */
    public function edit(ShopProduct $shopProduct): Response|JsonResponse
    {
        Gate::authorize('update', $shopProduct);

        $shop = $this->currentShop();
        $shopProduct->load('product');

        if (request()->wantsJson()) {
            return response()->json(['shop_product' => $shopProduct]);
        }

        return Inertia::render('shop/products/edit', [
            'shop' => $shop,
            'shopProduct' => $shopProduct,
        ]);
    }

    /**
     * Update shop-specific product details (price, details, thumbnail, status).
     */
    public function update(ShopProductRequest $request, ShopProduct $shopProduct): RedirectResponse|JsonResponse
    {
        Gate::authorize('update', $shopProduct);

        $shop = $this->currentShop();
        $dto = ShopProductDTO::fromRequest($request, shopId: $shop->id, productId: $shopProduct->product_id);
        $updated = $this->shopProductService->updateShopProduct($shopProduct, $dto);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Shop product updated successfully.',
                'shop_product' => $updated,
            ]);
        }

        return redirect()->route('shop.products.index')->with('success', 'Shop product updated successfully.');
    }

    /**
     * Remove a product from the shop.
     */
    public function destroy(ShopProduct $shopProduct): RedirectResponse|JsonResponse
    {
        Gate::authorize('delete', $shopProduct);

        $this->shopProductService->removeProductFromShop($shopProduct);

        if (request()->wantsJson()) {
            return response()->json(['message' => 'Product removed from your shop.']);
        }

        return redirect()->route('shop.products.index')->with('success', 'Product removed from your shop.');
    }
}
