<?php

namespace App\Services;

use App\DTOs\UserDTO;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;

class UserService
{
    /**
     * Get paginated shop owner users with search and filter support.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, User>
     */
    public function getShopOwners(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return User::query()
            ->where('role', 'shop_owner')
            ->with('shop:id,owner_id,name,slug,is_active')
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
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
     * Create a new shop owner account.
     */
    public function createShopOwner(UserDTO $dto): User
    {
        return User::create([
            'name' => $dto->name,
            'email' => $dto->email,
            'password' => $dto->password ? Hash::make($dto->password) : Hash::make('password123'),
            'role' => 'shop_owner',
            'is_active' => $dto->isActive,
            'email_verified_at' => now(),
        ]);
    }

    /**
     * Update an existing user.
     */
    public function updateUser(User $user, UserDTO $dto): User
    {
        $data = [
            'name' => $dto->name,
            'email' => $dto->email,
            'is_active' => $dto->isActive,
        ];

        if (! empty($dto->password)) {
            $data['password'] = Hash::make($dto->password);
        }

        $user->update($data);

        return $user->fresh();
    }

    /**
     * Delete a user.
     */
    public function deleteUser(User $user): bool
    {
        return (bool) $user->delete();
    }
}
