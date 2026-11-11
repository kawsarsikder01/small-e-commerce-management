<?php

namespace App\Services;

use App\DTOs\ProductDTO;
use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class ProductService
{
    public function __construct(
        protected FileUploadService $fileUploadService
    ) {}

    /**
     * Get paginated products for catalog with optional search/filters.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Product>
     */
    public function getAllProducts(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return Product::query()
            ->with('createdBy:id,name,role')
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('details', 'like', "%{$search}%");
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
     * Create a new product in the shared catalog.
     */
    public function createProduct(ProductDTO $dto): Product
    {
        $thumbnailPath = null;
        if ($dto->thumbnail instanceof UploadedFile) {
            $thumbnailPath = $this->fileUploadService->uploadFile($dto->thumbnail, 'products');
        } elseif (is_string($dto->thumbnail)) {
            $thumbnailPath = $dto->thumbnail;
        }

        $slug = $dto->slug ?: $this->generateUniqueSlug($dto->name);

        return Product::create([
            'name' => $dto->name,
            'slug' => $slug,
            'price' => $dto->price,
            'details' => $dto->details,
            'thumbnail' => $thumbnailPath,
            'created_by' => $dto->createdBy,
            'is_active' => $dto->isActive,
        ]);
    }

    /**
     * Update an existing product in the catalog.
     */
    public function updateProduct(Product $product, ProductDTO $dto): Product
    {
        $thumbnailPath = $product->thumbnail;
        if ($dto->thumbnail instanceof UploadedFile) {
            $thumbnailPath = $this->fileUploadService->uploadFile($dto->thumbnail, 'products', $product->thumbnail);
        }

        $slug = $product->slug;
        if ($product->name !== $dto->name && ! $dto->slug) {
            $slug = $this->generateUniqueSlug($dto->name, $product->id);
        } elseif ($dto->slug && $dto->slug !== $product->slug) {
            $slug = $this->generateUniqueSlug($dto->slug, $product->id);
        }

        $product->update([
            'name' => $dto->name,
            'slug' => $slug,
            'price' => $dto->price,
            'details' => $dto->details,
            'thumbnail' => $thumbnailPath,
            'is_active' => $dto->isActive,
        ]);

        return $product->fresh();
    }

    /**
     * Delete a product and its thumbnail safely.
     */
    public function deleteProduct(Product $product): bool
    {
        // Clean up any custom thumbnails uploaded by shops for this product
        foreach ($product->shopProducts as $shopProduct) {
            if ($shopProduct->thumbnail && $shopProduct->thumbnail !== $product->thumbnail) {
                $this->fileUploadService->deleteFile($shopProduct->thumbnail);
            }
        }

        if ($product->thumbnail) {
            $this->fileUploadService->deleteFile($product->thumbnail);
        }

        return (bool) $product->delete();
    }

    /**
     * Generate a unique slug for a product.
     */
    protected function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $slug = Str::slug($name);
        $originalSlug = $slug;
        $count = 1;

        while (Product::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$originalSlug}-{$count}";
            $count++;
        }

        return $slug;
    }
}
