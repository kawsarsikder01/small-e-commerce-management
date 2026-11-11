import { usePage } from '@inertiajs/react';
import type { Shop } from '@/types';

export function useCurrency(): {
    currencySymbol: string;
    currency: string;
    formatPrice: (
        amount: number | string,
        decimals?: number,
        shop?: Partial<Shop> | null,
    ) => string;
} {
    const page = usePage();
    const props = page.props as unknown as {
        currency_symbol?: string;
        currency?: string;
    };
    const currencySymbol = props.currency_symbol || '৳';
    const currency = props.currency || 'BDT';

    const formatPrice = (
        amount: number | string,
        decimals?: number,
        shop?: Partial<Shop> | null,
    ) => {
        const num = Number(amount) || 0;
        const finalDecimals = shop?.currency_decimals ?? decimals ?? 2;
        const formattedNumber = num.toFixed(finalDecimals);
        const position = shop?.currency_symbol_position || 'left';
        const space = shop?.has_space_between_price_and_symbol ? ' ' : '';

        return position === 'right'
            ? `${formattedNumber}${space}${currencySymbol}`
            : `${currencySymbol}${space}${formattedNumber}`;
    };

    return {
        currencySymbol,
        currency,
        formatPrice,
    };
}
