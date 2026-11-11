<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class BulkAddFromCatalogRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->role === 'shop_owner';
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'scope' => ['nullable', 'string', 'in:selected,all_available'],
            'product_ids' => ['required_unless:scope,all_available', 'array'],
            'product_ids.*' => ['integer', 'exists:products,id'],
            'pricing_type' => [
                'required',
                'string',
                'in:default,percentage_increase,percentage_decrease,fixed_increase,fixed_decrease',
            ],
            'adjustment_value' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
