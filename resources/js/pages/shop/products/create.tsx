import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Info } from 'lucide-react';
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
import type { Shop } from '@/types';

type Props = {
    shop: Shop;
};

export default function ShopProductsCreate({ shop }: Props) {
    const { currencySymbol } = useCurrency();
    const { data, setData, post, processing, errors } = useForm<{
        name: string;
        price: string;
        details: string;
        thumbnail: File | null;
        is_active: boolean;
    }>({
        name: '',
        price: '',
        details: '',
        thumbnail: null,
        is_active: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/shop/products');
    };

    return (
        <>
            <Head title={`Create New Product - ${shop.name}`} />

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
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Create New Product
                            </h1>
                            <p className="text-xs text-muted-foreground sm:text-sm">
                                Add a product to your shop &ldquo;{shop.name}
                                &rdquo; and the shared catalog.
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
                            form="shop-create-product-form"
                            disabled={processing}
                            className="flex-1 sm:flex-none"
                        >
                            {processing
                                ? 'Creating...'
                                : 'Create & List in Shop'}
                        </Button>
                    </div>
                </div>

                {/* Info Alert */}
                <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-xs sm:p-4 sm:text-sm">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5" />
                    <p className="leading-relaxed text-muted-foreground">
                        <strong className="text-foreground">
                            Shared Catalog Rule:
                        </strong>{' '}
                        Products created by your shop will immediately appear in
                        your shop listings and also become available in the
                        global shared catalog for other shop owners to discover.
                    </p>
                </div>

                {/* Form Layout */}
                <form
                    id="shop-create-product-form"
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
                >
                    {/* Left Side: Main Info & Media */}
                    <div className="space-y-4 sm:space-y-6 lg:col-span-2 xl:col-span-3">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Product Details
                                </CardTitle>
                                <CardDescription>
                                    Basic product details and specifications.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="name"
                                        className="text-sm font-medium"
                                    >
                                        Product Name{' '}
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
                                        placeholder="e.g. Wireless Noise-Cancelling Headphones"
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
                                        htmlFor="details"
                                        className="text-sm font-medium"
                                    >
                                        Product Description
                                    </Label>
                                    <textarea
                                        id="details"
                                        rows={5}
                                        value={data.details}
                                        onChange={(e) =>
                                            setData('details', e.target.value)
                                        }
                                        placeholder="Describe product features, highlights, and warranty details..."
                                        className="mt-1.5 flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    />
                                    {errors.details && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.details}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Product Image
                                </CardTitle>
                                <CardDescription>
                                    Upload an image for your product listing.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-4 sm:px-6">
                                <ImageUpload
                                    value={data.thumbnail}
                                    onChange={(file) =>
                                        setData('thumbnail', file)
                                    }
                                    error={errors.thumbnail}
                                    helperText="PNG, JPG, WEBP up to 2MB. Square 1:1 ratio recommended."
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Side: Pricing & Publishing Status */}
                    <div className="space-y-4 sm:space-y-6">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Shop Price
                                </CardTitle>
                                <CardDescription>
                                    Selling price in your storefront.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="price"
                                        className="text-sm font-medium"
                                    >
                                        Price{' '}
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
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Storefront Visibility
                                </CardTitle>
                                <CardDescription>
                                    Control customer visibility in your shop.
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
                                            Customers can view and buy this
                                            product in your shop.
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
                                form="shop-create-product-form"
                                disabled={processing}
                                className="flex-1"
                            >
                                {processing ? 'Creating...' : 'Create & List'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

ShopProductsCreate.layout = ({ shop }: Props) => ({
    breadcrumbs: [
        { title: shop.name, href: '/shop/products' },
        { title: 'My Products', href: '/shop/products' },
        { title: 'Create Product', href: '/shop/products/create' },
    ],
});
