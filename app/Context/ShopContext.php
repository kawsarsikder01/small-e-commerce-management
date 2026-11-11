<?php

namespace App\Context;

use App\Models\Shop;

/**
 * @property-read ?Shop $shop
 * @property-read ?int $id
 * @property-read ?int $owner_id
 * @property-read bool $is_active
 * @property-read string $currency
 * @property-read string $currency_symbol
 */
class ShopContext
{
    protected ?Shop $currentShop = null;

    public function set(?Shop $shop): void
    {
        $this->currentShop = $shop;
    }

    public function shop(): ?Shop
    {
        return $this->currentShop;
    }

    public function check(): bool
    {
        return $this->currentShop !== null;
    }

    public function id(): ?int
    {
        return $this->currentShop?->id;
    }

    public function ownerId(): ?int
    {
        return $this->currentShop?->owner_id;
    }

    public function isActive(): bool
    {
        return (bool) $this->currentShop?->is_active;
    }

    public static function currency(): string
    {
        return config('basic.default_currency', 'BDT');
    }

    public static function currencySymbol(): string
    {
        return config('basic.currency_symbol', '৳');
    }

    public function __get(string $name): mixed
    {
        return match ($name) {
            'id' => $this->id(),
            'owner_id' => $this->ownerId(),
            'is_active' => $this->isActive(),
            'currency' => self::currency(),
            'currency_symbol' => self::currencySymbol(),
            'shop' => $this->shop(),
            default => $this->currentShop ? $this->currentShop->{$name} : null,
        };
    }
}
