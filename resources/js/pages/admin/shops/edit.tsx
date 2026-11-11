import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { ImageUpload } from '@/components/image-upload';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCurrency } from '@/hooks/use-currency';
import type { Shop, User } from '@/types';

type Props = {
    shop: Shop;
    shopOwners: User[];
};

export default function AdminShopsEdit({ shop, shopOwners }: Props) {
    const { currencySymbol } = useCurrency();
    const { data, setData, post, processing, errors } = useForm<{
        _method: string;
        name: string;
        owner_id: string;
        description: string;
        logo: File | null;
        currency_decimals: number;
        currency_symbol_position: 'left' | 'right';
        has_space_between_price_and_symbol: boolean;
        is_active: boolean;
    }>({
        _method: 'PUT',
        name: shop.name || '',
        owner_id: shop.owner_id ? String(shop.owner_id) : '',
        description: shop.description || '',
        logo: null,
        currency_decimals: shop.currency_decimals ?? 2,
        currency_symbol_position:
            (shop.currency_symbol_position as 'left' | 'right') || 'left',
        has_space_between_price_and_symbol: Boolean(
            shop.has_space_between_price_and_symbol,
        ),
        is_active: Boolean(shop.is_active),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/shops/${shop.id}`);
    };

    return (
        <>
            <Head title={`Edit Shop - ${shop.name}`} />

            <div className="flex w-full flex-1 flex-col gap-4 p-3 sm:gap-6 sm:p-6">
                {/* Header with Title and Actions */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5 sm:items-center sm:gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            className="mt-0.5 h-8 w-8 shrink-0 sm:mt-0 sm:h-9 sm:w-9"
                        >
                            <Link href="/admin/shops">
                                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="sr-only">Back to Shops</span>
                            </Link>
                        </Button>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                    Edit Shop
                                </h1>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="h-7 text-xs"
                                >
                                    <Link
                                        href={`/shops/${shop.slug}`}
                                        target="_blank"
                                    >
                                        <ExternalLink className="mr-1 h-3.5 w-3.5" />{' '}
                                        View Storefront
                                    </Link>
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground sm:text-sm">
                                Manage details and settings for &ldquo;
                                {shop.name}&rdquo;.
                            </p>
                        </div>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <Button
                            variant="outline"
                            asChild
                            className="flex-1 sm:flex-none"
                        >
                            <Link href="/admin/shops">Cancel</Link>
                        </Button>
                        <Button
                            type="submit"
                            form="edit-shop-form"
                            disabled={processing}
                            className="flex-1 sm:flex-none"
                        >
                            {processing ? 'Saving...' : 'Update Shop'}
                        </Button>
                    </div>
                </div>

                {/* Form Layout */}
                <form
                    id="edit-shop-form"
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
                >
                    {/* Left Side: Profile & Logo */}
                    <div className="space-y-4 sm:space-y-6 lg:col-span-2 xl:col-span-3">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Shop Profile
                                </CardTitle>
                                <CardDescription>
                                    Basic store branding and ownership.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="name"
                                        className="text-sm font-medium"
                                    >
                                        Shop Name{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        placeholder="e.g. Urban Gadgets & Electronics"
                                        className="mt-1.5"
                                    />
                                    {errors.name && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="owner_id"
                                        className="text-sm font-medium"
                                    >
                                        Assigned Shop Owner{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <select
                                        id="owner_id"
                                        value={data.owner_id}
                                        onChange={(e) =>
                                            setData('owner_id', e.target.value)
                                        }
                                        className="mt-1.5 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <option value="" disabled>
                                            Select an owner account...
                                        </option>
                                        {shopOwners.map((owner) => (
                                            <option
                                                key={owner.id}
                                                value={owner.id}
                                            >
                                                {owner.name} ({owner.email})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.owner_id && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.owner_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="description"
                                        className="text-sm font-medium"
                                    >
                                        Shop Description & Tagline
                                    </Label>
                                    <textarea
                                        id="description"
                                        rows={4}
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Describe what this shop sells, shipping areas, and contact information..."
                                        className="mt-1.5 flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    />
                                    {errors.description && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Storefront Branding
                                </CardTitle>
                                <CardDescription>
                                    Update store logo or banner avatar.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-4 sm:px-6">
                                <ImageUpload
                                    value={data.logo || shop.formatted_logo}
                                    onChange={(file) => setData('logo', file)}
                                    error={errors.logo}
                                    helperText="PNG, JPG, SVG or WEBP up to 2MB. Leave unchanged to keep current logo."
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Side: Currency & Status */}
                    <div className="space-y-4 sm:space-y-6">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Currency Display
                                </CardTitle>
                                <CardDescription>
                                    Formatting options for prices.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="currency_decimals"
                                        className="text-sm font-medium"
                                    >
                                        Decimal Places
                                    </Label>
                                    <Input
                                        id="currency_decimals"
                                        type="number"
                                        min="0"
                                        max="4"
                                        value={data.currency_decimals}
                                        onChange={(e) =>
                                            setData(
                                                'currency_decimals',
                                                parseInt(e.target.value) || 0,
                                            )
                                        }
                                        className="mt-1.5 font-mono"
                                    />
                                </div>

                                <div>
                                    <Label
                                        htmlFor="currency_symbol_position"
                                        className="text-sm font-medium"
                                    >
                                        Symbol Placement
                                    </Label>
                                    <select
                                        id="currency_symbol_position"
                                        value={data.currency_symbol_position}
                                        onChange={(e) =>
                                            setData(
                                                'currency_symbol_position',
                                                e.target.value as
                                                    | 'left'
                                                    | 'right',
                                            )
                                        }
                                        className="mt-1.5 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <option value="left">
                                            Left ({currencySymbol}99.00)
                                        </option>
                                        <option value="right">
                                            Right (99.00{currencySymbol})
                                        </option>
                                    </select>
                                </div>

                                <div className="flex items-center gap-2 pt-1">
                                    <Checkbox
                                        id="has_space_between_price_and_symbol"
                                        checked={
                                            data.has_space_between_price_and_symbol
                                        }
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'has_space_between_price_and_symbol',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <Label
                                        htmlFor="has_space_between_price_and_symbol"
                                        className="cursor-pointer text-xs text-muted-foreground"
                                    >
                                        Add space between symbol and price (
                                        {currencySymbol} 99)
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Shop Status
                                </CardTitle>
                                <CardDescription>
                                    Control live storefront access.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-4 sm:px-6">
                                <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3.5">
                                    <Checkbox
                                        id="is_active"
                                        checked={data.is_active}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_active',
                                                Boolean(checked),
                                            )
                                        }
                                        className="mt-0.5"
                                    />
                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="is_active"
                                            className="cursor-pointer text-sm font-medium"
                                        >
                                            Active Storefront
                                        </Label>
                                        <p className="text-xs leading-snug text-muted-foreground">
                                            Customers can browse this shop and
                                            its products publicly.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Bottom Mobile Action Buttons */}
                        <div className="flex items-center gap-2 pt-2 sm:hidden">
                            <Button
                                variant="outline"
                                asChild
                                className="flex-1"
                            >
                                <Link href="/admin/shops">Cancel</Link>
                            </Button>
                            <Button
                                type="submit"
                                form="edit-shop-form"
                                disabled={processing}
                                className="flex-1"
                            >
                                {processing ? 'Saving...' : 'Update Shop'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

AdminShopsEdit.layout = ({ shop }: Props) => ({
    breadcrumbs: [
        { title: 'Admin', href: '/admin/shops' },
        { title: 'Shops', href: '/admin/shops' },
        { title: `Edit: ${shop.name}`, href: `/admin/shops/${shop.id}/edit` },
    ],
});
