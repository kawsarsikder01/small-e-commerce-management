import type { User } from './auth';

export type Product = {
    id: number;
    created_by?: number | null;
    name: string;
    slug: string;
    price: number;
    formatted_price?: string;
    details?: string | null;
    thumbnail?: string | null;
    formatted_thumbnail?: string;
    is_active: boolean;
    is_added_to_shop?: boolean;
    created_by_user?: User | null;
    created_at?: string;
    updated_at?: string;
};

export type Shop = {
    id: number;
    owner_id: number;
    name: string;
    slug: string;
    description?: string | null;
    logo?: string | null;
    formatted_logo?: string;
    currency_decimals?: number;
    currency_symbol_position?: 'left' | 'right';
    has_space_between_price_and_symbol?: boolean;
    is_active: boolean;
    owner?: User | null;
    shop_products_count?: number;
    created_at?: string;
    updated_at?: string;
};

export type ShopProduct = {
    id: number;
    shop_id: number;
    product_id: number;
    name?: string | null;
    effective_name?: string;
    price: number;
    formatted_price: string;
    details?: string | null;
    effective_details?: string | null;
    thumbnail?: string | null;
    effective_thumbnail?: string | null;
    formatted_thumbnail: string;
    is_active: boolean;
    product?: Product;
    shop?: Shop;
    created_at?: string;
    updated_at?: string;
};

export type PaginatedData<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number;
    to?: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
};
