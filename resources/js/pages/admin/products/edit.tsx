import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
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
import type { Product } from '@/types';

type Props = {
    product: Product;
};

export default function AdminProductsEdit({ product }: Props) {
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
        name: product.name || '',
        price: product.price ? String(product.price) : '',
        details: product.details || '',
        thumbnail: null,
        is_active: Boolean(product.is_active),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/products/${product.id}`);
    };

    return (
        <>
            <Head title={`Edit Product - ${product.name}`} />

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
                            <Link href="/admin/products">
                                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="sr-only">Back to Catalog</span>
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Edit Product
                            </h1>
                            <p className="text-xs text-muted-foreground sm:text-sm">
                                Updating &ldquo;{product.name}&rdquo; in the
                                shared catalog.
                            </p>
                        </div>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <Button
                            variant="outline"
                            asChild
                            className="flex-1 sm:flex-none"
                        >
                            <Link href="/admin/products">Cancel</Link>
                        </Button>
                        <Button
                            type="submit"
                            form="edit-product-form"
                            disabled={processing}
                            className="flex-1 sm:flex-none"
                        >
                            {processing ? 'Saving...' : 'Update Product'}
                        </Button>
                    </div>
                </div>

                {/* Form Layout */}
                <form
                    id="edit-product-form"
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
                >
                    {/* Left Side: Main Info & Media */}
                    <div className="space-y-4 sm:space-y-6 lg:col-span-2 xl:col-span-3">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    General Information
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
                                        Description & Specifications
                                    </Label>
                                    <textarea
                                        id="details"
                                        rows={5}
                                        value={data.details}
                                        onChange={(e) =>
                                            setData('details', e.target.value)
                                        }
                                        placeholder="Enter comprehensive product features, technical specifications, and box contents..."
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
                                    Product Media
                                </CardTitle>
                                <CardDescription>
                                    Update product photo or thumbnail.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-4 sm:px-6">
                                <ImageUpload
                                    value={
                                        data.thumbnail ||
                                        product.formatted_thumbnail
                                    }
                                    onChange={(file) =>
                                        setData('thumbnail', file)
                                    }
                                    error={errors.thumbnail}
                                    helperText="PNG, JPG, WEBP up to 2MB. Leave unchanged to keep current image."
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Side: Pricing & Publishing Status */}
                    <div className="space-y-4 sm:space-y-6">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Pricing
                                </CardTitle>
                                <CardDescription>
                                    Base catalog price across the system.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="price"
                                        className="text-sm font-medium"
                                    >
                                        Base Price{' '}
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
                                    Updating this base price will not alter
                                    products that shops have already
                                    custom-priced.
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Visibility
                                </CardTitle>
                                <CardDescription>
                                    Control catalog availability.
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
                                            Active in Catalog
                                        </Label>
                                        <p className="text-xs leading-snug text-muted-foreground">
                                            Available for merchants to list in
                                            their shops.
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
                                <Link href="/admin/products">Cancel</Link>
                            </Button>
                            <Button
                                type="submit"
                                form="edit-product-form"
                                disabled={processing}
                                className="flex-1"
                            >
                                {processing ? 'Saving...' : 'Update Product'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

AdminProductsEdit.layout = ({ product }: Props) => ({
    breadcrumbs: [
        { title: 'Admin', href: '/admin/products' },
        { title: 'Shared Catalog', href: '/admin/products' },
        {
            title: `Edit: ${product.name}`,
            href: `/admin/products/${product.id}/edit`,
        },
    ],
});
