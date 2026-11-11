<?php

namespace App\Services;

use App\DTOs\ProductDTO;
use App\DTOs\ShopProductDTO;
use App\Models\Product;
use App\Models\ShopProduct;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ShopProductService
{
    public function __construct(
        protected ProductService $productService,
        protected FileUploadService $fileUploadService
    ) {}

    /**
     * Get paginated products assigned to a specific shop.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, ShopProduct>
     */
    public function getShopProducts(int $shopId, array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return ShopProduct::query()
            ->where('shop_id', $shopId)
            ->with(['product.createdBy:id,name', 'shop:id,name,slug'])
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('details', 'like', "%{$search}%")
                        ->orWhereHas('product', function ($pq) use ($search) {
                            $pq->where('name', 'like', "%{$search}%")
                                ->orWhere('details', 'like', "%{$search}%");
                        });
                });
            })
            ->when(isset($filters['is_active']) && $filters['is_active'] !== '', function ($query) use ($filters) {
                $query->where('is_active', filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN));
            })
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Get shared catalog products available for a shop to add.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Product>
     */
    public function getCatalogAvailableForShop(int $shopId, array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $existingProductIds = ShopProduct::where('shop_id', $shopId)->pluck('product_id')->toArray();

        /** @var LengthAwarePaginator<int, Product> $paginator */
        $paginator = Product::query()
            ->where('is_active', true)
            ->with('createdBy:id,name,role')
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('details', 'like', "%{$search}%");
                });
            })
            ->when(! empty($filters['exclude_added']) || ($filters['status'] ?? null) === 'available', function ($query) use ($existingProductIds) {
                $query->whereNotIn('id', $existingProductIds);
            })
            ->when(($filters['status'] ?? null) === 'added', function ($query) use ($existingProductIds) {
                $query->whereIn('id', $existingProductIds);
            })
            ->latest('id')
            ->paginate($perPage);

        return $paginator->through(function (Product $product) use ($existingProductIds) {
            $product->is_added_to_shop = in_array($product->id, $existingProductIds, true);

            return $product;
        })->withQueryString();
    }

    /**
     * Add an existing shared catalog product to a shop.
     */
    public function addProductFromCatalog(
        int $shopId,
        int $productId,
        ?string $customName = null,
        ?float $customPrice = null,
        ?string $customDetails = null,
        mixed $customThumbnail = null,
        bool $isActive = true
    ): ShopProduct {
        $product = Product::findOrFail($productId);

        $name = ! empty($customName) ? trim($customName) : null;
        if ($name === trim($product->name)) {
            $name = null;
        }

        $price = $customPrice !== null ? $customPrice : (float) $product->price;

        $details = $customDetails !== null ? trim($customDetails) : null;
        if ($details === trim((string) $product->details)) {
            $details = null;
        }

        $thumbnailPath = null;
        if ($customThumbnail instanceof UploadedFile) {
            $thumbnailPath = $this->fileUploadService->uploadFile($customThumbnail, 'shop_products');
        } elseif (is_string($customThumbnail)) {
            $thumbnailPath = $customThumbnail;
        }

        $alreadyExists = ShopProduct::where('shop_id', $shopId)
            ->where('product_id', $productId)
            ->exists();

        if ($alreadyExists) {
            throw ValidationException::withMessages([
                'product_id' => 'This product is already imported into your shop.',
            ]);
        }

        return ShopProduct::create([
            'shop_id' => $shopId,
            'product_id' => $productId,
            'name' => $name,
            'price' => $price,
            'details' => $details,
            'thumbnail' => $thumbnailPath,
            'is_active' => $isActive,
        ]);
    }

    /**
     * Calculate adjusted price based on strategy and value.
     */
    public function calculateAdjustedPrice(float $basePrice, string $pricingType = 'default', float $adjustmentValue = 0.0): float
    {
        return match ($pricingType) {
            'percentage_increase' => round($basePrice * (1 + ($adjustmentValue / 100)), 2),
            'percentage_decrease' => max(0.01, round($basePrice * (1 - ($adjustmentValue / 100)), 2)),
            'fixed_increase' => round($basePrice + $adjustmentValue, 2),
            'fixed_decrease' => max(0.01, round($basePrice - $adjustmentValue, 2)),
            default => round($basePrice, 2),
        };
    }

    /**
     * Bulk add shared catalog products to a shop with optional pricing adjustment.
     *
     * @param  array<int>  $productIds
     * @return int Number of products added or updated
     */
    public function bulkAddProductsFromCatalog(
        int $shopId,
        array $productIds,
        string $pricingType = 'default',
        float $adjustmentValue = 0.0,
        bool $isActive = true
    ): int {
        if (empty($productIds)) {
            return 0;
        }

        // Strictly exclude products that are already in this shop
        $alreadyImportedIds = ShopProduct::where('shop_id', $shopId)
            ->whereIn('product_id', $productIds)
            ->pluck('product_id')
            ->toArray();

        $allowedProductIds = array_values(array_diff($productIds, $alreadyImportedIds));

        if (empty($allowedProductIds)) {
            return 0;
        }

        $products = Product::whereIn('id', $allowedProductIds)
            ->where('is_active', true)
            ->get();

        return DB::transaction(function () use ($shopId, $products, $pricingType, $adjustmentValue, $isActive) {
            $count = 0;
            foreach ($products as $product) {
                $finalPrice = $this->calculateAdjustedPrice((float) $product->price, $pricingType, $adjustmentValue);

                ShopProduct::create([
                    'shop_id' => $shopId,
                    'product_id' => $product->id,
                    'price' => $finalPrice,
                    'details' => $product->details,
                    'thumbnail' => null,
                    'is_active' => $isActive,
                ]);

                $count++;
            }

            return $count;
        });
    }

    /**
     * Shop owner creates a product: saves to shared catalog AND attaches to their shop.
     */
    public function createProductAndAddToShop(
        int $shopId,
        ProductDTO $dto,
        ?float $shopPrice = null,
        ?string $shopDetails = null,
        mixed $shopThumbnail = null
    ): ShopProduct {
        // 1. Create product in shared catalog
        $product = $this->productService->createProduct($dto);

        // 2. Attach to the shop
        $finalPrice = $shopPrice !== null ? $shopPrice : (float) $product->price;
        $finalDetails = $shopDetails !== null ? $shopDetails : $product->details;

        $thumbnailPath = null;
        if ($shopThumbnail instanceof UploadedFile) {
            $thumbnailPath = $this->fileUploadService->uploadFile($shopThumbnail, 'shop_products');
        } elseif (is_string($shopThumbnail)) {
            $thumbnailPath = $shopThumbnail;
        } else {
            // Inherit the product's catalog thumbnail if not overridden
            $thumbnailPath = $product->thumbnail;
        }

        return ShopProduct::create([
            'shop_id' => $shopId,
            'product_id' => $product->id,
            'price' => $finalPrice,
            'details' => $finalDetails,
            'thumbnail' => $thumbnailPath,
            'is_active' => true,
        ]);
    }

    /**
     * Update shop-specific product details (price, details, thumbnail, is_active).
     */
    public function updateShopProduct(ShopProduct $shopProduct, ShopProductDTO $dto): ShopProduct
    {
        $thumbnailPath = $shopProduct->thumbnail;
        if ($dto->thumbnail instanceof UploadedFile) {
            $thumbnailPath = $this->fileUploadService->uploadFile($dto->thumbnail, 'shop_products', $shopProduct->thumbnail);
        }

        $shopProduct->update([
            'name' => $dto->name,
            'price' => $dto->price,
            'details' => $dto->details,
            'thumbnail' => $thumbnailPath,
            'is_active' => $dto->isActive,
        ]);

        return $shopProduct->fresh();
    }

    /**
     * Remove a product from a shop's listings.
     */
    public function removeProductFromShop(ShopProduct $shopProduct): bool
    {
        $product = $shopProduct->product;
        $productThumbnail = $product instanceof Product ? $product->thumbnail : null;

        if ($shopProduct->thumbnail && $shopProduct->thumbnail !== $productThumbnail) {
            $this->fileUploadService->deleteFile($shopProduct->thumbnail);
        }

        return (bool) $shopProduct->delete();
    }
}
