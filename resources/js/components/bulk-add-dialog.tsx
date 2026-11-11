import { router } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowUpRight,
    Check,
    Layers,
    Percent,
    Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { useCurrency } from '@/hooks/use-currency';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import type { Shop } from '@/types';

type PricingCategory = 'default' | 'percentage' | 'fixed';
type Direction = 'increase' | 'decrease';

interface BulkAddDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    shop: Shop;
    selectedIds: number[];
    isAllAvailable?: boolean;
    availableCount?: number;
    onSuccess?: () => void;
}

export function BulkAddDialog({
    open,
    onOpenChange,
    shop,
    selectedIds,
    isAllAvailable = false,
    availableCount = 0,
    onSuccess,
}: BulkAddDialogProps) {
    const { currencySymbol } = useCurrency();
    const [pricingCategory, setPricingCategory] =
        useState<PricingCategory>('default');
    const [direction, setDirection] = useState<Direction>('increase');
    const [percentageValue, setPercentageValue] = useState<string>('10');
    const [fixedValue, setFixedValue] = useState<string>('5.00');
    const [isActive, setIsActive] = useState<boolean>(true);
    const [processing, setProcessing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Calculate target count
    const targetCount = isAllAvailable ? availableCount : selectedIds.length;

    // Calculate sample price for live preview
    const calculateSamplePrice = (base: number): number => {
        if (pricingCategory === 'default') {
            return base;
        }

        if (pricingCategory === 'percentage') {
            const pct = parseFloat(percentageValue) || 0;
            if (direction === 'increase') {
                return Number((base * (1 + pct / 100)).toFixed(2));
            }
            return Math.max(0.01, Number((base * (1 - pct / 100)).toFixed(2)));
        }

        if (pricingCategory === 'fixed') {
            const amt = parseFloat(fixedValue) || 0;
            if (direction === 'increase') {
                return Number((base + amt).toFixed(2));
            }
            return Math.max(0.01, Number((base - amt).toFixed(2)));
        }

        return base;
    };

    const sample100 = calculateSamplePrice(100.0);
    const sample50 = calculateSamplePrice(50.0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!isAllAvailable && selectedIds.length === 0) {
            setError('Please select at least one product to import.');
            return;
        }

        if (targetCount === 0) {
            setError('There are no available products to add.');
            return;
        }

        let pricing_type = 'default';
        let adjustment_value = 0;

        if (pricingCategory === 'percentage') {
            pricing_type =
                direction === 'increase'
                    ? 'percentage_increase'
                    : 'percentage_decrease';
            adjustment_value = Math.max(0, parseFloat(percentageValue) || 0);
        } else if (pricingCategory === 'fixed') {
            pricing_type =
                direction === 'increase' ? 'fixed_increase' : 'fixed_decrease';
            adjustment_value = Math.max(0, parseFloat(fixedValue) || 0);
        }

        setProcessing(true);

        router.post(
            '/shop/catalog/bulk-add',
            {
                scope: isAllAvailable ? 'all_available' : 'selected',
                product_ids: isAllAvailable ? [] : selectedIds,
                pricing_type,
                adjustment_value,
                is_active: isActive,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setProcessing(false);
                    onOpenChange(false);
                    if (onSuccess) {
                        onSuccess();
                    }
                },
                onError: (errs) => {
                    setProcessing(false);
                    setError(
                        Object.values(errs)[0] ||
                            'Failed to bulk import products.',
                    );
                },
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <DialogHeader className="gap-1.5">
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Layers className="h-5 w-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-xl">
                                    {isAllAvailable
                                        ? `Bulk Add All ${availableCount} Available Products`
                                        : `Bulk Add ${selectedIds.length} ${selectedIds.length === 1 ? 'Product' : 'Products'} to ${shop.name}`}
                                </DialogTitle>
                                <DialogDescription className="text-xs">
                                    Set pricing rules for the {targetCount}{' '}
                                    {targetCount === 1 ? 'product' : 'products'}{' '}
                                    being added to {shop.name}.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {error && (
                        <div className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-xs font-medium text-destructive">
                            {error}
                        </div>
                    )}

                    {/* Pricing Strategy Selector */}
                    <div className="space-y-3">
                        <Label className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Pricing Strategy
                        </Label>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {/* Strategy 1: Default Base Price */}
                            <button
                                type="button"
                                onClick={() => setPricingCategory('default')}
                                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                                    pricingCategory === 'default'
                                        ? 'border-primary bg-primary/5 text-foreground ring-1 ring-primary'
                                        : 'border-input text-muted-foreground hover:bg-muted/50'
                                }`}
                            >
                                <span className="mb-1 flex h-5 w-5 items-center justify-center text-sm font-bold text-primary">
                                    {currencySymbol}
                                </span>
                                <span className="text-xs font-semibold text-foreground">
                                    Default Base Price
                                </span>
                                <span className="mt-0.5 text-[10px] text-muted-foreground">
                                    Keep catalog prices
                                </span>
                            </button>

                            {/* Strategy 2: Percentage Margin */}
                            <button
                                type="button"
                                onClick={() => setPricingCategory('percentage')}
                                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                                    pricingCategory === 'percentage'
                                        ? 'border-primary bg-primary/5 text-foreground ring-1 ring-primary'
                                        : 'border-input text-muted-foreground hover:bg-muted/50'
                                }`}
                            >
                                <Percent className="mb-1 h-5 w-5 text-primary" />
                                <span className="text-xs font-semibold text-foreground">
                                    Percentage (% Margin)
                                </span>
                                <span className="mt-0.5 text-[10px] text-muted-foreground">
                                    Increase or decrease %
                                </span>
                            </button>

                            {/* Strategy 3: Fixed Amount */}
                            <button
                                type="button"
                                onClick={() => setPricingCategory('fixed')}
                                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                                    pricingCategory === 'fixed'
                                        ? 'border-primary bg-primary/5 text-foreground ring-1 ring-primary'
                                        : 'border-input text-muted-foreground hover:bg-muted/50'
                                }`}
                            >
                                <Sparkles className="mb-1 h-5 w-5 text-primary" />
                                <span className="text-xs font-semibold text-foreground">
                                    Fixed Offset ({currencySymbol})
                                </span>
                                <span className="mt-0.5 text-[10px] text-muted-foreground">
                                    Flat +{currencySymbol} or -{currencySymbol}{' '}
                                    on all
                                </span>
                            </button>
                        </div>

                        {/* Parameter Controls for Percentage / Fixed */}
                        {pricingCategory !== 'default' && (
                            <div className="space-y-3 rounded-lg border bg-muted/40 p-3.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs font-medium">
                                        Adjustment Direction
                                    </Label>
                                    <div className="flex items-center gap-1 rounded-md border bg-muted p-0.5 text-xs">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDirection('increase')
                                            }
                                            className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-all ${
                                                direction === 'increase'
                                                    ? 'bg-background text-primary shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            <ArrowUpRight className="h-3 w-3" />{' '}
                                            Increase (+)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDirection('decrease')
                                            }
                                            className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-all ${
                                                direction === 'decrease'
                                                    ? 'bg-background text-destructive shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            <ArrowDownRight className="h-3 w-3" />{' '}
                                            Decrease (-)
                                        </button>
                                    </div>
                                </div>

                                {pricingCategory === 'percentage' && (
                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor="pct-input"
                                            className="text-xs font-medium"
                                        >
                                            Percentage Value (%)
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="pct-input"
                                                type="number"
                                                step="0.1"
                                                min="0.1"
                                                max="1000"
                                                value={percentageValue}
                                                onChange={(e) =>
                                                    setPercentageValue(
                                                        e.target.value,
                                                    )
                                                }
                                                className="pr-8 text-sm"
                                                placeholder="e.g. 15"
                                                required
                                            />
                                            <span className="absolute top-2.5 right-3 text-xs font-semibold text-muted-foreground">
                                                %
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {pricingCategory === 'fixed' && (
                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor="fixed-input"
                                            className="text-xs font-medium"
                                        >
                                            Fixed Amount ({currencySymbol})
                                        </Label>
                                        <div className="relative">
                                            <span className="absolute top-2.5 left-3 text-xs font-semibold text-muted-foreground">
                                                {currencySymbol}
                                            </span>
                                            <Input
                                                id="fixed-input"
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                value={fixedValue}
                                                onChange={(e) =>
                                                    setFixedValue(
                                                        e.target.value,
                                                    )
                                                }
                                                className="pl-7 text-sm"
                                                placeholder="e.g. 5.00"
                                                required
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Live Price Calculator Preview */}
                        <div className="space-y-2 rounded-lg border bg-background/80 p-3 text-xs">
                            <div className="flex items-center justify-between font-semibold text-foreground">
                                <span className="flex items-center gap-1.5">
                                    <Sparkles className="h-3.5 w-3.5 text-primary" />{' '}
                                    Live Pricing Preview
                                </span>
                                <span className="text-[11px] font-normal text-muted-foreground">
                                    Minimum price floor: {currencySymbol}0.01
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
                                <div className="flex flex-col justify-between rounded border bg-muted/50 p-2">
                                    <span className="text-[10px] text-muted-foreground uppercase">
                                        {currencySymbol}100.00 Base Item
                                    </span>
                                    <div className="mt-1 flex items-baseline gap-1.5">
                                        <span className="text-sm font-bold text-foreground">
                                            {currencySymbol}
                                            {sample100.toFixed(2)}
                                        </span>
                                        {sample100 !== 100 && (
                                            <span
                                                className={`text-[10px] font-semibold ${
                                                    sample100 > 100
                                                        ? 'text-emerald-600'
                                                        : 'text-amber-600'
                                                }`}
                                            >
                                                {sample100 > 100
                                                    ? `+${currencySymbol}${(sample100 - 100).toFixed(2)}`
                                                    : `-${currencySymbol}${(100 - sample100).toFixed(2)}`}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col justify-between rounded border bg-muted/50 p-2">
                                    <span className="text-[10px] text-muted-foreground uppercase">
                                        {currencySymbol}50.00 Base Item
                                    </span>
                                    <div className="mt-1 flex items-baseline gap-1.5">
                                        <span className="text-sm font-bold text-foreground">
                                            {currencySymbol}
                                            {sample50.toFixed(2)}
                                        </span>
                                        {sample50 !== 50 && (
                                            <span
                                                className={`text-[10px] font-semibold ${
                                                    sample50 > 50
                                                        ? 'text-emerald-600'
                                                        : 'text-amber-600'
                                                }`}
                                            >
                                                {sample50 > 50
                                                    ? `+${currencySymbol}${(sample50 - 50).toFixed(2)}`
                                                    : `-${currencySymbol}${(50 - sample50).toFixed(2)}`}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Storefront Visibility */}
                    <label
                        htmlFor="active-toggle"
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg border bg-muted/20 p-3 transition-colors select-none hover:bg-muted/40"
                    >
                        <Checkbox
                            id="active-toggle"
                            checked={isActive}
                            onCheckedChange={(checked) =>
                                setIsActive(Boolean(checked))
                            }
                        />
                        <div className="text-xs">
                            <div className="font-semibold text-foreground">
                                Publish products immediately
                            </div>
                            <div className="text-muted-foreground">
                                Products will be instantly visible to customers
                                visiting {shop.name}.
                            </div>
                        </div>
                    </label>

                    <DialogFooter className="gap-2 border-t pt-3 sm:gap-3">
                        <DialogClose asChild>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={processing}
                            >
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button
                            type="submit"
                            disabled={processing || targetCount === 0}
                            className="gap-1.5"
                        >
                            {processing ? (
                                <>
                                    <Spinner className="h-4 w-4" /> Importing...
                                </>
                            ) : (
                                <>
                                    <Check className="h-4 w-4" /> Add{' '}
                                    {targetCount}{' '}
                                    {targetCount === 1 ? 'Product' : 'Products'}{' '}
                                    to Shop
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
