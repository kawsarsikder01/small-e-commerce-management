<?php

namespace App\Models;

use Database\Factories\ShopFactory;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $owner_id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property string|null $logo
 * @property bool $is_active
 * @property int|null $currency_decimals
 * @property string|null $currency_symbol_position
 * @property bool $has_space_between_price_and_symbol
 * @property-read string $formatted_logo
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Appends(['formatted_logo'])]
#[Fillable(['owner_id', 'name', 'slug', 'description', 'logo', 'is_active', 'currency_decimals', 'currency_symbol_position', 'has_space_between_price_and_symbol'])]
class Shop extends Model
{
    /** @use HasFactory<ShopFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'has_space_between_price_and_symbol' => 'boolean',
            'currency_decimals' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * @return HasMany<ShopProduct, $this>
     */
    public function shopProducts(): HasMany
    {
        return $this->hasMany(ShopProduct::class, 'shop_id');
    }

    /**
     * @return BelongsToMany<Product, $this>
     */
    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'shop_products')
            ->withPivot(['price', 'details', 'thumbnail', 'is_active'])
            ->withTimestamps();
    }

    public function getFormattedLogoAttribute(): string
    {
        return getFile($this->logo);
    }
}
