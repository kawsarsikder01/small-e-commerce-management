<?php

namespace App\DTOs;

use App\Models\ShopProduct;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;

readonly class ShopProductDTO
{
    public function __construct(
        public int $shopId,
        public int $productId,
        public float $price,
        public ?string $name = null,
        public ?string $details = null,
        public UploadedFile|string|null $thumbnail = null,
        public bool $isActive = true,
        public ?int $id = null,
    ) {}

    /**
     * Create the DTO directly from a request.
     */
    public static function fromRequest(Request $request, ?int $shopId = null, ?int $productId = null): self
    {
        $validated = $request instanceof FormRequest ? $request->validated() : [];

        $resolvedShopId = $shopId
            ?? (isset($validated['shop_id']) ? (int) $validated['shop_id'] : null)
            ?? ($request->input('shop_id') ? (int) $request->input('shop_id') : 0);

        $resolvedProductId = $productId
            ?? (isset($validated['product_id']) ? (int) $validated['product_id'] : null)
            ?? ($request->input('product_id') ? (int) $request->input('product_id') : 0);

        $price = $validated['price'] ?? $request->input('price', 0.0);
        $name = $validated['name'] ?? $request->input('name');
        $details = $validated['details'] ?? $request->input('details');
        $thumbnail = $request->file('thumbnail') ?? ($validated['thumbnail'] ?? $request->input('thumbnail'));

        $isActive = $request->has('is_active')
            ? $request->boolean('is_active')
            : (bool) ($validated['is_active'] ?? true);

        return new self(
            shopId: $resolvedShopId,
            productId: $resolvedProductId,
            price: (float) $price,
            name: $name,
            details: $details,
            thumbnail: $thumbnail,
            isActive: $isActive,
        );
    }

    /**
     * Create the DTO from an associative array.
     *
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            shopId: (int) ($data['shop_id'] ?? $data['shopId'] ?? 0),
            productId: (int) ($data['product_id'] ?? $data['productId'] ?? 0),
            price: (float) ($data['price'] ?? 0.0),
            name: $data['name'] ?? null,
            details: $data['details'] ?? null,
            thumbnail: $data['thumbnail'] ?? null,
            isActive: (bool) ($data['is_active'] ?? $data['isActive'] ?? true),
            id: isset($data['id']) ? (int) $data['id'] : null,
        );
    }

    /**
     * Create the DTO from a ShopProduct Eloquent model.
     */
    public static function fromModel(ShopProduct $shopProduct): self
    {
        return new self(
            shopId: (int) $shopProduct->shop_id,
            productId: (int) $shopProduct->product_id,
            price: (float) $shopProduct->price,
            name: $shopProduct->name,
            details: $shopProduct->details,
            thumbnail: $shopProduct->thumbnail,
            isActive: (bool) $shopProduct->is_active,
            id: $shopProduct->id,
        );
    }

    /**
     * Convert the DTO to an array suitable for database storage.
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $data = [
            'shop_id' => $this->shopId,
            'product_id' => $this->productId,
            'name' => $this->name,
            'price' => $this->price,
            'details' => $this->details,
            'is_active' => $this->isActive,
        ];

        if (is_string($this->thumbnail)) {
            $data['thumbnail'] = $this->thumbnail;
        }

        return $data;
    }
}
