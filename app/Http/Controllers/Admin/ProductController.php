<?php

namespace App\Http\Controllers\Admin;

use App\DTOs\ProductDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(
        protected ProductService $productService
    ) {}

    public function index(Request $request): Response|JsonResponse
    {
        $products = $this->productService->getAllProducts($request->all());

        if ($request->wantsJson()) {
            return response()->json($products);
        }

        return Inertia::render('admin/products/index', [
            'products' => $products,
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/create');
    }

    public function store(ProductRequest $request): RedirectResponse|JsonResponse
    {
        $dto = ProductDTO::fromRequest($request);
        $product = $this->productService->createProduct($dto);

        if ($request->wantsJson()) {
            return response()->json(['message' => 'Product created successfully.', 'product' => $product], 201);
        }

        return redirect()->route('admin.products.index')->with('success', 'Product created successfully in shared catalog.');
    }

    public function edit(Product $product): Response|JsonResponse
    {
        if (request()->wantsJson()) {
            return response()->json($product);
        }

        return Inertia::render('admin/products/edit', [
            'product' => $product,
        ]);
    }

    public function update(ProductRequest $request, Product $product): RedirectResponse|JsonResponse
    {
        $dto = ProductDTO::fromRequest($request);
        $updatedProduct = $this->productService->updateProduct($product, $dto);

        if ($request->wantsJson()) {
            return response()->json(['message' => 'Product updated successfully.', 'product' => $updatedProduct]);
        }

        return redirect()->route('admin.products.index')->with('success', 'Product updated successfully.');
    }

    public function destroy(Product $product): RedirectResponse|JsonResponse
    {
        $this->productService->deleteProduct($product);

        if (request()->wantsJson()) {
            return response()->json(['message' => 'Product deleted successfully.']);
        }

        return redirect()->route('admin.products.index')->with('success', 'Product deleted successfully.');
    }
}
