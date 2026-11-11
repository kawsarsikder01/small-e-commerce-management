<?php

namespace App\Http\Middleware;

use App\Context\ShopContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetShopContext
{
    public function __construct(
        protected ShopContext $shopContext
    ) {}

    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->role === 'shop_owner') {
            $shop = $user->shop;

            if (! $shop || ! $shop->is_active) {
                abort(403, 'No active shop was found.');
            }

            // Set the shop in the singleton.
            $this->shopContext->set($shop);
        }

        return $next($request);
    }
}
