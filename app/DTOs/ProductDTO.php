<?php

namespace App\DTOs;

use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;

readonly class ProductDTO
{
    public function __construct(
        public string $name,
        public float $price,
        public ?string $details = null,
        public UploadedFile|string|null $thumbnail = null,
        public ?int $createdBy = null,
        public ?int $shopId = null, // Indicates a shop owner created the product.
        public bool $isActive = true,
        public ?string $slug = null,
        public ?int $id = null,
    ) {}

    /**
     * Create the DTO directly from a request.
     */
    public static function fromRequest(Request $request, ?int $shopId = null): self
    {
        $validated = $request instanceof FormRequest ? $request->validated() : [];

        $name = $validated['name'] ?? $request->input('name', '');
        $price = $validated['price'] ?? $request->input('price', 0.0);
        $details = $validated['details'] ?? $request->input('details');
        $slug = $validated['slug'] ?? $request->input('slug');
        $resolvedShopId = $shopId ?? ($validated['shop_id'] ?? $request->input('shop_id'));

        return new self(
            name: (string) $name,
            price: (float) $price,
            details: $details,
            thumbnail: $request->file('thumbnail'),
            createdBy: $request->user()?->id,
            shopId: $resolvedShopId ? (int) $resolvedShopId : null,
            isActive: (bool) $request->boolean('is_active', true),
            slug: $slug,
        );
    }

    /**
     * Create the DTO from an associative array.
     *
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data, ?int $shopId = null): self
    {
        return new self(
            name: (string) ($data['name'] ?? ''),
            price: (float) ($data['price'] ?? 0.0),
            details: $data['details'] ?? null,
            thumbnail: $data['thumbnail'] ?? null,
            createdBy: isset($data['created_by']) ? (int) $data['created_by'] : ($data['createdBy'] ?? null),
            shopId: $shopId ?? (isset($data['shop_id']) ? (int) $data['shop_id'] : ($data['shopId'] ?? null)),
            isActive: (bool) ($data['is_active'] ?? $data['isActive'] ?? true),
            slug: $data['slug'] ?? null,
            id: isset($data['id']) ? (int) $data['id'] : null,
        );
    }

    /**
     * Create the DTO from a Product Eloquent model.
     */
    public static function fromModel(Product $product, ?int $shopId = null): self
    {
        return new self(
            name: $product->name,
            price: (float) $product->price,
            details: $product->details,
            thumbnail: $product->thumbnail,
            createdBy: $product->created_by,
            shopId: $shopId,
            isActive: (bool) $product->is_active,
            slug: $product->slug,
            id: $product->id,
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
            'name' => $this->name,
            'price' => $this->price,
            'details' => $this->details,
            'created_by' => $this->createdBy,
            'is_active' => $this->isActive,
        ];

        if ($this->slug !== null) {
            $data['slug'] = $this->slug;
        }

        if (is_string($this->thumbnail)) {
            $data['thumbnail'] = $this->thumbnail;
        }

        return $data;
    }
}
