<?php

namespace App\Http\Controllers\Admin;

use App\DTOs\ShopDTO;
use App\DTOs\UserDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\ShopOwnerRequest;
use App\Models\User;
use App\Services\ShopService;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ShopOwnerController extends Controller
{
    public function __construct(
        protected UserService $userService,
        protected ShopService $shopService
    ) {}

    public function index(Request $request): Response|JsonResponse
    {
        $shopOwners = $this->userService->getShopOwners($request->all());

        if ($request->wantsJson()) {
            return response()->json($shopOwners);
        }

        return Inertia::render('admin/shop-owners/index', [
            'shopOwners' => $shopOwners,
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/shop-owners/create');
    }

    public function store(ShopOwnerRequest $request): RedirectResponse|JsonResponse
    {
        $shopOwner = DB::transaction(function () use ($request) {
            $dto = UserDTO::fromRequest($request);
            $owner = $this->userService->createShopOwner($dto);

            if ($request->boolean('create_shop') && filled($request->input('shop_name'))) {
                $this->shopService->createShop(new ShopDTO(
                    ownerId: $owner->id,
                    name: $request->string('shop_name')->toString(),
                    description: $request->input('shop_description'),
                    isActive: true,
                ));
            }

            return $owner;
        });

        if ($request->wantsJson()) {
            return response()->json(['message' => 'Shop owner account created successfully.', 'user' => $shopOwner], 201);
        }

        return redirect()->route('admin.shop-owners.index')->with('success', 'Shop owner account created successfully.');
    }

    public function edit(User $shopOwner): Response|JsonResponse
    {
        if ($shopOwner->role !== 'shop_owner') {
            abort(404, 'Shop owner not found.');
        }

        if (request()->wantsJson()) {
            return response()->json($shopOwner);
        }

        return Inertia::render('admin/shop-owners/edit', [
            'shopOwner' => $shopOwner,
        ]);
    }

    public function update(ShopOwnerRequest $request, User $shopOwner): RedirectResponse|JsonResponse
    {
        if ($shopOwner->role !== 'shop_owner') {
            abort(404, 'Shop owner not found.');
        }

        $dto = UserDTO::fromRequest($request);
        $updatedUser = $this->userService->updateUser($shopOwner, $dto);

        if ($request->wantsJson()) {
            return response()->json(['message' => 'Shop owner account updated successfully.', 'user' => $updatedUser]);
        }

        return redirect()->route('admin.shop-owners.index')->with('success', 'Shop owner account updated successfully.');
    }

    public function destroy(User $shopOwner): RedirectResponse|JsonResponse
    {
        if ($shopOwner->role !== 'shop_owner') {
            abort(404, 'Shop owner not found.');
        }

        if ($shopOwner->id === auth()->id()) {
            abort(403, 'You cannot delete your own account.');
        }

        $this->userService->deleteUser($shopOwner);

        if (request()->wantsJson()) {
            return response()->json(['message' => 'Shop owner deleted successfully.']);
        }

        return redirect()->route('admin.shop-owners.index')->with('success', 'Shop owner deleted successfully.');
    }
}
