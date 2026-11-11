<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered shop owner with their shop.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'shop_name' => ['required', 'string', 'max:255'],
            'shop_description' => ['nullable', 'string', 'max:1000'],
        ], [
            'shop_name.required' => 'Please provide a name for your shop.',
        ])->validate();

        return DB::transaction(function () use ($input) {
            $user = User::create([
                'name' => $input['name'],
                'email' => $input['email'],
                'password' => $input['password'],
                'role' => 'shop_owner',
                'is_active' => true,
                'email_verified_at' => now(),
            ]);

            $slug = Str::slug($input['shop_name']);
            if (empty($slug)) {
                $slug = 'shop-'.Str::lower(Str::random(6));
            }
            $originalSlug = $slug;
            $count = 1;

            while (Shop::where('slug', $slug)->exists()) {
                $slug = "{$originalSlug}-{$count}";
                $count++;
            }

            Shop::create([
                'owner_id' => $user->id,
                'name' => $input['shop_name'],
                'slug' => $slug,
                'description' => $input['shop_description'] ?? null,
                'currency_decimals' => 2,
                'currency_symbol_position' => 'left',
                'has_space_between_price_and_symbol' => false,
                'is_active' => true,
            ]);

            return $user;
        });
    }
}
