<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Shop;
use App\Models\ShopProduct;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(AdminSeeder::class);

        $admin = User::where('role', 'admin')->first();

        // 1. Create a demo shop owner with an active shop
        $merchant = User::updateOrCreate(
            ['email' => 'merchant@example.com'],
            [
                'name' => 'John Merchant',
                'password' => Hash::make('password'),
                'role' => 'shop_owner',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        $shop = Shop::updateOrCreate(
            ['slug' => 'apex-electronics'],
            [
                'owner_id' => $merchant->id,
                'name' => 'Apex Electronics',
                'description' => 'Premium electronics, smart home gadgets, and tech accessories.',
                'currency_decimals' => 2,
                'currency_symbol_position' => 'left',
                'has_space_between_price_and_symbol' => false,
                'is_active' => true,
            ]
        );

        // 2. Seed shared catalog products
        $catalogProducts = [
            [
                'name' => 'Wireless Noise-Cancelling Headphones',
                'price' => 149.99,
                'details' => 'Premium over-ear wireless headphones with active noise cancellation and 30-hour battery life.',
                'created_by' => $admin?->id,
            ],
            [
                'name' => 'Mechanical Gaming Keyboard',
                'price' => 89.99,
                'details' => 'RGB backlit mechanical keyboard with hot-swappable switches and ergonomic wrist rest.',
                'created_by' => $admin?->id,
            ],
            [
                'name' => 'Ultra HD 4K Webcam',
                'price' => 69.99,
                'details' => 'Crisp 4K video webcam with dual stereo microphones and autofocus for streaming and meetings.',
                'created_by' => $merchant->id,
            ],
            [
                'name' => 'Smart Fitness Watch Pro',
                'price' => 199.99,
                'details' => 'Fitness smartwatch with heart rate monitoring, GPS tracking, and water resistance.',
                'created_by' => $admin?->id,
            ],
            [
                'name' => 'Ergonomic Vertical Mouse',
                'price' => 39.99,
                'details' => 'Wireless ergonomic mouse designed to reduce wrist strain during long working sessions.',
                'created_by' => $admin?->id,
            ],
        ];

        $createdProducts = [];
        foreach ($catalogProducts as $item) {
            $createdProducts[] = Product::updateOrCreate(
                ['slug' => Str::slug($item['name'])],
                [
                    'name' => $item['name'],
                    'price' => $item['price'],
                    'details' => $item['details'],
                    'created_by' => $item['created_by'],
                    'is_active' => true,
                ]
            );
        }

        // 3. Assign 3 products to the shop (leaving 2 unassigned in shared catalog for testing)
        ShopProduct::updateOrCreate(
            ['shop_id' => $shop->id, 'product_id' => $createdProducts[0]->id],
            [
                'price' => 139.99,
                'details' => 'Apex Electronics special: 1-year free replacement warranty included!',
                'is_active' => true,
            ]
        );

        ShopProduct::updateOrCreate(
            ['shop_id' => $shop->id, 'product_id' => $createdProducts[1]->id],
            [
                'price' => 89.99,
                'details' => $createdProducts[1]->details,
                'is_active' => true,
            ]
        );

        ShopProduct::updateOrCreate(
            ['shop_id' => $shop->id, 'product_id' => $createdProducts[2]->id],
            [
                'price' => 65.00,
                'details' => $createdProducts[2]->details,
                'is_active' => true,
            ]
        );
    }
}
