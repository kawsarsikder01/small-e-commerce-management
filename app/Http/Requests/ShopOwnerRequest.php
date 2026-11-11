<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ShopOwnerRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $routeParam = $this->route('shop_owner') ?? $this->route('user');
        $userId = $routeParam instanceof User ? $routeParam->id : (is_numeric($routeParam) ? (int) $routeParam : null);
        $createShop = $this->boolean('create_shop');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($userId),
            ],
            'password' => [$userId ? 'nullable' : 'required', 'string', 'min:8'],
            'is_active' => ['nullable', 'boolean'],
            'create_shop' => ['nullable', 'boolean'],
            'shop_name' => [Rule::requiredIf($createShop), 'nullable', 'string', 'max:255'],
            'shop_description' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'shop_name.required' => 'Please provide a name for the storefront.',
        ];
    }
}
