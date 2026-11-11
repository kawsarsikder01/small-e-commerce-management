<?php

namespace App\Http\Controllers\Admin;

use App\DTOs\ShopDTO;
use App\DTOs\UserDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\ShopRequest;
use App\Models\Shop;
use App\Models\User;
use App\Services\ShopService;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    public function __construct(
        protected ShopService $shopService,
        protected UserService $userService,
    ) {}

    public function index(Request $request): Response|JsonResponse
    {
        $shops = $this->shopService->getAllShops($request->all());

        if ($request->wantsJson()) {
            return response()->json($shops);
        }

        return Inertia::render('admin/shops/index', [
            'shops' => $shops,
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function create(): Response|JsonResponse
    {
        $shopOwners = User::where('role', 'shop_owner')
            ->where('is_active', true)
            ->whereDoesntHave('shop')
            ->select('id', 'name', 'email')
            ->get();

        if (request()->wantsJson()) {
            return response()->json(['shop_owners' => $shopOwners]);
        }

        return Inertia::render('admin/shops/create', [
            'shopOwners' => $shopOwners,
        ]);
    }

    public function store(ShopRequest $request): RedirectResponse|JsonResponse
    {
        $shop = DB::transaction(function () use ($request) {
            $ownerId = $request->input('owner_id');

            if ($request->boolean('create_new_owner')) {
                $owner = $this->userService->createShopOwner(new UserDTO(
                    name: (string) $request->input('owner_name'),
                    email: (string) $request->input('owner_email'),
                    password: (string) $request->input('owner_password'),
                    role: 'shop_owner',
                    isActive: true,
                ));

                $ownerId = $owner->id;
            }

            $dto = new ShopDTO(
                ownerId: (int) $ownerId,
                name: $request->string('name')->toString(),
                description: $request->input('description'),
                logo: $request->file('logo'),
                currencyDecimals: $request->has('currency_decimals') ? (int) $request->input('currency_decimals') : 2,
                currencySymbolPosition: $request->input('currency_symbol_position', 'left'),
                hasSpaceBetweenPriceAndSymbol: $request->boolean('has_space_between_price_and_symbol'),
                isActive: $request->boolean('is_active', true),
            );

            return $this->shopService->createShop($dto);
        });

        if ($request->wantsJson()) {
            return response()->json(['message' => 'Shop created successfully.', 'shop' => $shop], 201);
        }

        return redirect()->route('admin.shops.index')->with('success', 'Shop created successfully.');
    }

    public function edit(Shop $shop): Response|JsonResponse
    {
        $shopOwners = User::where('role', 'shop_owner')
            ->where('is_active', true)
            ->where(function ($query) use ($shop) {
                $query->whereDoesntHave('shop')
                    ->orWhere('id', $shop->owner_id);
            })
            ->select('id', 'name', 'email')
            ->get();

        if (request()->wantsJson()) {
            return response()->json(['shop' => $shop, 'shop_owners' => $shopOwners]);
        }

        return Inertia::render('admin/shops/edit', [
            'shop' => $shop,
            'shopOwners' => $shopOwners,
        ]);
    }

    public function update(ShopRequest $request, Shop $shop): RedirectResponse|JsonResponse
    {
        $dto = ShopDTO::fromRequest($request);
        $updatedShop = $this->shopService->updateShop($shop, $dto);

        if ($request->wantsJson()) {
            return response()->json(['message' => 'Shop updated successfully.', 'shop' => $updatedShop]);
        }

        return redirect()->route('admin.shops.index')->with('success', 'Shop updated successfully.');
    }

    public function destroy(Shop $shop): RedirectResponse|JsonResponse
    {
        $this->shopService->deleteShop($shop);

        if (request()->wantsJson()) {
            return response()->json(['message' => 'Shop deleted successfully.']);
        }

        return redirect()->route('admin.shops.index')->with('success', 'Shop deleted successfully.');
    }
}
