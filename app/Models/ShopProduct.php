<?php

namespace App\Models;

use Database\Factories\ShopProductFactory;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $shop_id
 * @property int $product_id
 * @property string|null $name
 * @property float $price
 * @property string|null $details
 * @property string|null $thumbnail
 * @property bool $is_active
 * @property-read string $effective_name
 * @property-read string $formatted_price
 * @property-read string $formatted_thumbnail
 * @property-read string|null $effective_thumbnail
 * @property-read string|null $effective_details
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['shop_id', 'product_id', 'name', 'price', 'details', 'thumbnail', 'is_active'])]
#[Appends(['formatted_price', 'formatted_thumbnail', 'effective_name'])]
class ShopProduct extends Model
{
    /** @use HasFactory<ShopProductFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'float',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Shop, $this>
     */
    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class, 'shop_id');
    }

    /**
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    public function getFormattedPriceAttribute(): string
    {
        $shop = $this->relationLoaded('shop') ? $this->shop : null;

        return formatPrice((float) ($this->price ?? 0.0), $shop);
    }

    public function getEffectiveNameAttribute(): string
    {
        if (! empty($this->name)) {
            return $this->name;
        }

        $product = $this->product;

        return $product instanceof Product ? (string) $product->name : '';
    }

    public function getEffectiveThumbnailAttribute(): ?string
    {
        if ($this->thumbnail) {
            return $this->thumbnail;
        }

        $product = $this->product;

        return $product instanceof Product ? $product->thumbnail : null;
    }

    public function getEffectiveDetailsAttribute(): ?string
    {
        if ($this->details) {
            return $this->details;
        }

        $product = $this->product;

        return $product instanceof Product ? $product->details : null;
    }

    public function getFormattedThumbnailAttribute(): string
    {
        return getFile($this->effective_thumbnail);
    }
}
