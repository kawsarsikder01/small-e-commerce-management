<?php

namespace App\Http\Requests;

use App\Models\Shop;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ShopRequest extends FormRequest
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
        $routeParam = $this->route('shop');
        $shopId = $routeParam instanceof Shop ? $routeParam->id : (is_numeric($routeParam) ? (int) $routeParam : null);
        $createNewOwner = $this->boolean('create_new_owner') && ! $shopId;

        return [
            'name' => ['required', 'string', 'max:255'],
            'create_new_owner' => ['nullable', 'boolean'],
            'owner_id' => [
                Rule::requiredIf(! $createNewOwner),
                'nullable',
                'integer',
                'exists:users,id',
                Rule::unique('shops', 'owner_id')->ignore($shopId),
            ],
            'owner_name' => [
                Rule::requiredIf($createNewOwner),
                'nullable',
                'string',
                'max:255',
            ],
            'owner_email' => [
                Rule::requiredIf($createNewOwner),
                'nullable',
                'email',
                'max:255',
                'unique:users,email',
            ],
            'owner_password' => [
                Rule::requiredIf($createNewOwner),
                'nullable',
                'string',
                'min:8',
            ],
            'description' => ['nullable', 'string'],
            'logo' => ['nullable', 'image', 'max:2048'],
            'currency_decimals' => ['nullable', 'integer', 'min:0', 'max:4'],
            'currency_symbol_position' => ['nullable', 'in:left,right'],
            'has_space_between_price_and_symbol' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'owner_id.required' => 'Please select an assigned shop owner or choose to create a new owner.',
            'owner_id.unique' => 'This merchant already owns a shop. A shop owner can only be assigned to one shop.',
            'owner_name.required' => 'Please provide the shop owner name.',
            'owner_email.required' => 'Please provide the shop owner email address.',
            'owner_email.unique' => 'This email address is already in use by another account.',
            'owner_password.required' => 'Please set a secure password (minimum 8 characters) for the new shop owner.',
        ];
    }
}
