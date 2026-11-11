import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Layers } from 'lucide-react';
import { ImageUpload } from '@/components/image-upload';
import { Badge } from '@/components/ui/badge';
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
import type { Shop, ShopProduct } from '@/types';

type Props = {
    shop: Shop;
    shopProduct: ShopProduct;
};

export default function ShopProductsEdit({ shop, shopProduct }: Props) {
    const { currencySymbol } = useCurrency();
    const { data, setData, post, processing, errors } = useForm<{
        _method: string;
        name: string;
        price: string;
        details: string;
        thumbnail: File | null;
        is_active: boolean;
    }>({
        _method: 'PUT',
        name: shopProduct.name || shopProduct.product?.name || '',
        price: shopProduct.price ? String(shopProduct.price) : '',
        details: shopProduct.details || shopProduct.product?.details || '',
        thumbnail: null,
        is_active: Boolean(shopProduct.is_active),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/shop/products/${shopProduct.id}`);
    };

    return (
        <>
            <Head title={`Customize Listing - ${shopProduct.product?.name}`} />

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
                            <Link href="/shop/products">
                                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="sr-only">
                                    Back to Products
                                </span>
                            </Link>
                        </Button>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                    Customize Shop Listing
                                </h1>
                                <Badge variant="outline" className="text-xs">
                                    {shop.name}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground sm:text-sm">
                                Override price, description, and thumbnail
                                specifically for your shop.
                            </p>
                        </div>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <Button
                            variant="outline"
                            asChild
                            className="flex-1 sm:flex-none"
                        >
                            <Link href="/shop/products">Cancel</Link>
                        </Button>
                        <Button
                            type="submit"
                            form="shop-edit-product-form"
                            disabled={processing}
                            className="flex-1 sm:flex-none"
                        >
                            {processing ? 'Saving...' : 'Save Customizations'}
                        </Button>
                    </div>
                </div>

                {/* Catalog Reference Banner */}
                <Card className="border-dashed bg-muted/30 py-3 sm:py-4">
                    <CardContent className="flex flex-col justify-between gap-3 px-4 py-0 sm:flex-row sm:items-center sm:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-background sm:h-10 sm:w-10">
                                <Layers className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase sm:text-xs">
                                    Catalog Product
                                </p>
                                <p className="text-sm font-semibold">
                                    {shopProduct.product?.name}
                                </p>
                            </div>
                        </div>
                        <div className="text-left sm:text-right">
                            <p className="text-[10px] text-muted-foreground sm:text-xs">
                                Catalog Base Price
                            </p>
                            <p className="font-mono text-sm font-medium">
                                {shopProduct.product?.formatted_price ||
                                    `${currencySymbol}${shopProduct.product?.price}`}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Form Layout */}
                <form
                    id="shop-edit-product-form"
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
                >
                    {/* Left Side: Custom Details & Media */}
                    <div className="space-y-4 sm:space-y-6 lg:col-span-2 xl:col-span-3">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Custom Product Name
                                </CardTitle>
                                <CardDescription>
                                    Optionally customize the title of this
                                    product for your store.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="name"
                                        className="text-sm font-medium"
                                    >
                                        Display Name in Shop
                                    </Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        placeholder={
                                            shopProduct.product?.name ||
                                            'Enter custom name'
                                        }
                                        className="mt-1.5"
                                    />
                                    {errors.name && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Catalog name:{' '}
                                        <strong>
                                            {shopProduct.product?.name}
                                        </strong>
                                        . You can change this to suit your
                                        store's branding.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Custom Description
                                </CardTitle>
                                <CardDescription>
                                    Shop-specific marketing copy or warranty
                                    terms.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="details"
                                        className="text-sm font-medium"
                                    >
                                        Description & Details
                                    </Label>
                                    <textarea
                                        id="details"
                                        rows={5}
                                        value={data.details}
                                        onChange={(e) =>
                                            setData('details', e.target.value)
                                        }
                                        placeholder="Customize product description for your shop..."
                                        className="mt-1.5 flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    />
                                    {errors.details && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.details}
                                        </p>
                                    )}
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Leave as default or provide specific
                                        details exclusive to your store.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Custom Image / Thumbnail
                                </CardTitle>
                                <CardDescription>
                                    Optionally override the catalog thumbnail
                                    with your own shop photo.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-4 sm:px-6">
                                <ImageUpload
                                    value={
                                        data.thumbnail ||
                                        shopProduct.formatted_thumbnail
                                    }
                                    onChange={(file) =>
                                        setData('thumbnail', file)
                                    }
                                    error={errors.thumbnail}
                                    helperText="PNG, JPG, WEBP up to 2MB. Leave as-is to use the catalog thumbnail."
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Side: Shop Price & Visibility */}
                    <div className="space-y-4 sm:space-y-6">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Shop Selling Price
                                </CardTitle>
                                <CardDescription>
                                    Set the price customers pay in your shop.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="price"
                                        className="text-sm font-medium"
                                    >
                                        Selling Price{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative mt-1.5">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
                                            <span className="text-xs font-semibold text-muted-foreground">
                                                {currencySymbol}
                                            </span>
                                        </div>
                                        <Input
                                            id="price"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.price}
                                            onChange={(e) =>
                                                setData('price', e.target.value)
                                            }
                                            placeholder="0.00"
                                            className="pl-8 font-mono"
                                        />
                                    </div>
                                    {errors.price && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.price}
                                        </p>
                                    )}
                                </div>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Base catalog price was{' '}
                                    {shopProduct.product?.formatted_price ||
                                        `${currencySymbol}${shopProduct.product?.price}`}
                                    . You can charge higher or offer discounts.
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Storefront Visibility
                                </CardTitle>
                                <CardDescription>
                                    Control customer access in your shop.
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
                                            Visible in Storefront
                                        </Label>
                                        <p className="text-xs leading-snug text-muted-foreground">
                                            Customers can see and purchase this
                                            item in your storefront.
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
                                <Link href="/shop/products">Cancel</Link>
                            </Button>
                            <Button
                                type="submit"
                                form="shop-edit-product-form"
                                disabled={processing}
                                className="flex-1"
                            >
                                {processing ? 'Saving...' : 'Save'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

ShopProductsEdit.layout = ({ shop, shopProduct }: Props) => ({
    breadcrumbs: [
        { title: shop.name, href: '/shop/products' },
        { title: 'My Products', href: '/shop/products' },
        {
            title: `Customize: ${shopProduct.product?.name}`,
            href: `/shop/products/${shopProduct.id}/edit`,
        },
    ],
});
