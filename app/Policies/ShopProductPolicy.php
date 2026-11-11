<?php

namespace App\Policies;

use App\Models\ShopProduct;
use App\Models\User;

class ShopProductPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        if ($user->role === 'admin') {
            return true;
        }

        return null;
    }

    /** Determine whether the owner can view products. */
    public function viewAny(User $user): bool
    {
        // The user must own a shop.
        return $user->role === 'shop_owner' && $user->shop()->exists();
    }

    /** Determine whether the owner can view a product. */
    public function view(User $user, ShopProduct $shopProduct): bool
    {
        return $shopProduct->shop_id === $user->shop?->id || $shopProduct->shop?->owner_id === $user->id;
    }

    /** Determine whether the owner can create a product. */
    public function create(User $user): bool
    {
        // The shop must be active.
        return $user->role === 'shop_owner' && $user->shop !== null && $user->shop->is_active;
    }

    /** Determine whether the owner can update a product. */
    public function update(User $user, ShopProduct $shopProduct): bool
    {
        return $shopProduct->shop_id === $user->shop?->id || $shopProduct->shop?->owner_id === $user->id;
    }

    /** Determine whether the owner can delete a product. */
    public function delete(User $user, ShopProduct $shopProduct): bool
    {
        return $shopProduct->shop_id === $user->shop?->id || $shopProduct->shop?->owner_id === $user->id;
    }

    /** Determine whether the owner can restore a product. */
    public function restore(User $user, ShopProduct $shopProduct): bool
    {
        return $shopProduct->shop_id === $user->shop?->id || $shopProduct->shop?->owner_id === $user->id;
    }

    /** Determine whether the owner can permanently delete a product. */
    public function forceDelete(User $user, ShopProduct $shopProduct): bool
    {
        return $shopProduct->shop_id === $user->shop?->id || $shopProduct->shop?->owner_id === $user->id;
    }
}
