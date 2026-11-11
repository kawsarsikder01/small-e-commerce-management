<?php

use App\Context\ShopContext;
use App\Models\Shop;
use App\Services\FileUploadService;
use Illuminate\Http\UploadedFile;

function formatPrice(float $price, ?Shop $shop = null): string
{
    $shopContext = app(ShopContext::class);
    $activeShop = $shop ?? $shopContext->shop;

    $decimals = $activeShop->currency_decimals ?? 2;
    $symbol = $shopContext->currency_symbol;

    $symbolPosition = $activeShop->currency_symbol_position ?? 'left';
    $hasSpace = $activeShop->has_space_between_price_and_symbol ?? false;

    $formattedPrice = number_format(
        (float) $price,
        $decimals,
        '.',
        ','
    );

    $separator = $hasSpace ? ' ' : '';

    return $symbolPosition === 'right'
        ? $formattedPrice.$separator.$symbol
        : $symbol.$separator.$formattedPrice;
}

function uploadFile(
    ?UploadedFile $file,
    string $folder = 'uploads',
    ?string $oldPath = null,
    ?string $protectedPath = null,
    string $disk = 'public'
): ?string {
    return app(FileUploadService::class)->uploadFile($file, $folder, $oldPath, $protectedPath, $disk);
}

function deleteFile(?string $path, ?string $protectedPath = null, string $disk = 'public'): bool
{
    return app(FileUploadService::class)->deleteFile($path, $protectedPath, $disk);
}

function getFile(
    ?string $path,
    string $disk = 'public',
    ?string $default = 'assets/images/placeholder.png'
): string {
    return app(FileUploadService::class)->getFile($path, $disk, $default);
}
