<?php

namespace App\DTOs;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

readonly class UserDTO
{
    public function __construct(
        public string $name,
        public string $email,
        public ?string $password = null,
        public string $role = 'shop_owner',
        public bool $isActive = true,
        public ?Carbon $emailVerifiedAt = null,
        public ?int $id = null,
    ) {}

    /**
     * Create the DTO directly from a request.
     */
    public static function fromRequest(Request $request): self
    {
        $validated = $request instanceof FormRequest ? $request->validated() : [];

        $name = $validated['name'] ?? $request->input('name', '');
        $email = $validated['email'] ?? $request->input('email', '');
        $password = $validated['password'] ?? $request->input('password');
        $role = $validated['role'] ?? $request->input('role', 'shop_owner');

        $isActive = $request->has('is_active')
            ? $request->boolean('is_active')
            : (bool) ($validated['is_active'] ?? true);

        return new self(
            name: (string) $name,
            email: (string) $email,
            password: $password,
            role: (string) $role,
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
        $emailVerifiedAt = null;
        if (! empty($data['email_verified_at'])) {
            $emailVerifiedAt = $data['email_verified_at'] instanceof Carbon
                ? $data['email_verified_at']
                : Carbon::parse($data['email_verified_at']);
        }

        return new self(
            name: (string) ($data['name'] ?? ''),
            email: (string) ($data['email'] ?? ''),
            password: $data['password'] ?? null,
            role: (string) ($data['role'] ?? 'shop_owner'),
            isActive: (bool) ($data['is_active'] ?? $data['isActive'] ?? true),
            emailVerifiedAt: $emailVerifiedAt,
            id: isset($data['id']) ? (int) $data['id'] : null,
        );
    }

    /**
     * Create the DTO from a User Eloquent model.
     */
    public static function fromModel(User $user): self
    {
        return new self(
            name: $user->name,
            email: $user->email,
            password: null,
            role: $user->role ?? 'shop_owner',
            isActive: (bool) $user->is_active,
            emailVerifiedAt: $user->email_verified_at,
            id: $user->id,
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
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'is_active' => $this->isActive,
        ];

        if ($this->password !== null) {
            $data['password'] = $this->password;
        }

        if ($this->emailVerifiedAt !== null) {
            $data['email_verified_at'] = $this->emailVerifiedAt;
        }

        return $data;
    }
}
