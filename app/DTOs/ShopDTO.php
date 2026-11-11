<?php

namespace App\DTOs;

use App\Models\Shop;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;

readonly class ShopDTO
{
    public function __construct(
        public string $name,
        public int $ownerId,
        public ?string $slug = null,
        public ?string $description = null,
        public UploadedFile|string|null $logo = null,
        public ?int $currencyDecimals = 2,
        public ?string $currencySymbolPosition = 'left',
        public bool $hasSpaceBetweenPriceAndSymbol = false,
        public bool $isActive = true,
        public ?int $id = null,
    ) {}

    /**
     * Create the DTO directly from a request.
     */
    public static function fromRequest(Request $request, ?int $ownerId = null): self
    {
        $validated = $request instanceof FormRequest ? $request->validated() : [];

        $name = $validated['name'] ?? $request->input('name', '');
        $user = $request->user();
        $resolvedOwnerId = $ownerId
            ?? (isset($validated['owner_id']) ? (int) $validated['owner_id'] : null)
            ?? ($request->input('owner_id') ? (int) $request->input('owner_id') : null)
            ?? ($user ? $user->id : 0);

        $slug = $validated['slug'] ?? $request->input('slug');
        $description = $validated['description'] ?? $request->input('description');
        $logo = $request->file('logo') ?? ($validated['logo'] ?? $request->input('logo'));

        $currencyDecimals = isset($validated['currency_decimals'])
            ? (int) $validated['currency_decimals']
            : ($request->has('currency_decimals') ? (int) $request->input('currency_decimals') : 2);

        $currencySymbolPosition = $validated['currency_symbol_position']
            ?? $request->input('currency_symbol_position', 'left');

        $hasSpace = $request->has('has_space_between_price_and_symbol')
            ? $request->boolean('has_space_between_price_and_symbol')
            : (bool) ($validated['has_space_between_price_and_symbol'] ?? false);

        $isActive = $request->has('is_active')
            ? $request->boolean('is_active')
            : (bool) ($validated['is_active'] ?? true);

        return new self(
            name: (string) $name,
            ownerId: $resolvedOwnerId,
            slug: $slug,
            description: $description,
            logo: $logo,
            currencyDecimals: $currencyDecimals,
            currencySymbolPosition: $currencySymbolPosition,
            hasSpaceBetweenPriceAndSymbol: $hasSpace,
            isActive: $isActive,
        );
    }

    /**
     * Create the DTO from an associative array.
     *
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            name: (string) ($data['name'] ?? ''),
            ownerId: (int) ($data['owner_id'] ?? $data['ownerId'] ?? 0),
            slug: $data['slug'] ?? null,
            description: $data['description'] ?? null,
            logo: $data['logo'] ?? null,
            currencyDecimals: isset($data['currency_decimals'])
                ? (int) $data['currency_decimals']
                : ($data['currencyDecimals'] ?? 2),
            currencySymbolPosition: $data['currency_symbol_position'] ?? $data['currencySymbolPosition'] ?? 'left',
            hasSpaceBetweenPriceAndSymbol: (bool) ($data['has_space_between_price_and_symbol'] ?? $data['hasSpaceBetweenPriceAndSymbol'] ?? false),
            isActive: (bool) ($data['is_active'] ?? $data['isActive'] ?? true),
            id: isset($data['id']) ? (int) $data['id'] : null,
        );
    }

    /**
     * Create the DTO from a Shop Eloquent model.
     */
    public static function fromModel(Shop $shop): self
    {
        return new self(
            name: $shop->name,
            ownerId: (int) $shop->owner_id,
            slug: $shop->slug,
            description: $shop->description,
            logo: $shop->logo,
            currencyDecimals: $shop->currency_decimals,
            currencySymbolPosition: $shop->currency_symbol_position,
            hasSpaceBetweenPriceAndSymbol: (bool) $shop->has_space_between_price_and_symbol,
            isActive: (bool) $shop->is_active,
            id: $shop->id,
        );
    }

    /**
     * Convert the DTO to an array suitable for database storage.
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $data = [
            'owner_id' => $this->ownerId,
            'name' => $this->name,
            'description' => $this->description,
            'currency_decimals' => $this->currencyDecimals,
            'currency_symbol_position' => $this->currencySymbolPosition,
            'has_space_between_price_and_symbol' => $this->hasSpaceBetweenPriceAndSymbol,
            'is_active' => $this->isActive,
        ];

        if ($this->slug !== null) {
            $data['slug'] = $this->slug;
        }

        if (is_string($this->logo)) {
            $data['logo'] = $this->logo;
        }

        return $data;
    }
}
