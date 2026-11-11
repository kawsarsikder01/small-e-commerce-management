<?php

namespace App\Services;

use App\DTOs\ShopDTO;
use App\Models\Shop;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class ShopService
{
    public function __construct(
        protected FileUploadService $fileUploadService
    ) {}

    /**
     * Get paginated shops with optional search/filters.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Shop>
     */
    public function getAllShops(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return Shop::query()
            ->with('owner:id,name,email,role')
            ->withCount('shopProducts')
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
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
     * Create a new shop.
     */
    public function createShop(ShopDTO $dto): Shop
    {
        $logoPath = null;
        if ($dto->logo instanceof UploadedFile) {
            $logoPath = $this->fileUploadService->uploadFile($dto->logo, 'shops');
        } elseif (is_string($dto->logo)) {
            $logoPath = $dto->logo;
        }

        $slug = $dto->slug ?: $this->generateUniqueSlug($dto->name);

        return Shop::create([
            'owner_id' => $dto->ownerId,
            'name' => $dto->name,
            'slug' => $slug,
            'description' => $dto->description,
            'logo' => $logoPath,
            'currency_decimals' => $dto->currencyDecimals ?? 2,
            'currency_symbol_position' => $dto->currencySymbolPosition ?? 'left',
            'has_space_between_price_and_symbol' => $dto->hasSpaceBetweenPriceAndSymbol,
            'is_active' => $dto->isActive,
        ]);
    }

    /**
     * Update an existing shop.
     */
    public function updateShop(Shop $shop, ShopDTO $dto): Shop
    {
        $logoPath = $shop->logo;
        if ($dto->logo instanceof UploadedFile) {
            $logoPath = $this->fileUploadService->uploadFile($dto->logo, 'shops', $shop->logo);
        }

        $slug = $shop->slug;
        if ($shop->name !== $dto->name && ! $dto->slug) {
            $slug = $this->generateUniqueSlug($dto->name, $shop->id);
        } elseif ($dto->slug && $dto->slug !== $shop->slug) {
            $slug = $this->generateUniqueSlug($dto->slug, $shop->id);
        }

        $shop->update([
            'owner_id' => $dto->ownerId,
            'name' => $dto->name,
            'slug' => $slug,
            'description' => $dto->description,
            'logo' => $logoPath,
            'currency_decimals' => $dto->currencyDecimals ?? 2,
            'currency_symbol_position' => $dto->currencySymbolPosition ?? 'left',
            'has_space_between_price_and_symbol' => $dto->hasSpaceBetweenPriceAndSymbol,
            'is_active' => $dto->isActive,
        ]);

        return $shop->fresh();
    }

    /**
     * Delete a shop and its logo.
     */
    public function deleteShop(Shop $shop): bool
    {
        if ($shop->logo) {
            $this->fileUploadService->deleteFile($shop->logo);
        }

        return (bool) $shop->delete();
    }

    /**
     * Generate a unique slug for a shop.
     */
    protected function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $slug = Str::slug($name);
        $originalSlug = $slug;
        $count = 1;

        while (Shop::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$originalSlug}-{$count}";
            $count++;
        }

        return $slug;
    }
}
