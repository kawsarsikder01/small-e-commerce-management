import { Head, Link, router } from '@inertiajs/react';
import { Edit, ExternalLink, Layers, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DeleteConfirmDialog } from '@/components/delete-confirm-dialog';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useCurrency } from '@/hooks/use-currency';
import type { PaginatedData, Shop, ShopProduct } from '@/types';

type Props = {
    shop: Shop;
    products: PaginatedData<ShopProduct>;
    filters: {
        search?: string;
        is_active?: string;
    };
};

export default function ShopProductsIndex({ shop, products, filters }: Props) {
    const { currencySymbol } = useCurrency();
    const [search, setSearch] = useState(filters.search || '');
    const [deleteTarget, setDeleteTarget] = useState<{
        id: number;
        name: string;
    } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/shop/products',
            { search },
            { preserveState: true, replace: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setIsDeleting(true);
        router.delete(`/shop/products/${deleteTarget.id}`, {
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title={`My Products - ${shop.name}`} />

            <div className="flex w-full flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                {shop.name}
                            </h1>
                            <Badge
                                variant={
                                    shop.is_active ? 'default' : 'secondary'
                                }
                            >
                                {shop.is_active
                                    ? 'Shop Online'
                                    : 'Shop Inactive'}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Manage your shop's custom product pricing, details,
                            and catalog listings.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/shops/${shop.slug}`} target="_blank">
                                <ExternalLink className="mr-2 h-4 w-4" /> View
                                Storefront
                            </Link>
                        </Button>
                        <Button variant="secondary" asChild>
                            <Link href="/shop/catalog">
                                <Layers className="mr-2 h-4 w-4" /> Browse
                                Shared Catalog
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/shop/products/create">
                                <Plus className="mr-2 h-4 w-4" /> Add New
                                Product
                            </Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">
                            Active Shop Listings
                        </CardTitle>
                        <CardDescription>
                            Total {products.total} products currently assigned
                            to your shop.
                        </CardDescription>
                        <form
                            onSubmit={handleSearch}
                            className="mt-2 flex w-full gap-2 sm:max-w-sm"
                        >
                            <div className="relative flex-1">
                                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search by product name..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <Button type="submit" variant="secondary">
                                Search
                            </Button>
                        </form>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/50 text-xs font-medium text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-6 py-3">Product</th>
                                        <th className="px-6 py-3">
                                            My Shop Price
                                        </th>
                                        <th className="px-6 py-3">
                                            Catalog Base Price
                                        </th>
                                        <th className="px-6 py-3">
                                            Visibility
                                        </th>
                                        <th className="px-6 py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {products.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="py-12 text-center"
                                            >
                                                <div className="mx-auto max-w-sm space-y-3">
                                                    <Layers className="mx-auto h-10 w-10 text-muted-foreground" />
                                                    <h3 className="font-semibold text-foreground">
                                                        No products listed in
                                                        your shop
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground">
                                                        Browse the shared
                                                        product catalog to
                                                        select products, or
                                                        create brand new
                                                        products.
                                                    </p>
                                                    <div className="flex justify-center gap-2 pt-2">
                                                        <Button
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <Link href="/shop/catalog">
                                                                Browse Shared
                                                                Catalog
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        products.data.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={
                                                                item.formatted_thumbnail ||
                                                                '/assets/images/placeholder.png'
                                                            }
                                                            alt={
                                                                item.product
                                                                    ?.name ||
                                                                'Product'
                                                            }
                                                            className="h-10 w-10 rounded-md border object-cover"
                                                        />
                                                        <div>
                                                            <div className="flex items-center gap-1.5 font-semibold text-foreground">
                                                                <span>
                                                                    {item.effective_name ||
                                                                        item.name ||
                                                                        item
                                                                            .product
                                                                            ?.name ||
                                                                        'Unnamed Product'}
                                                                </span>
                                                                {item.name &&
                                                                    item.name !==
                                                                        item
                                                                            .product
                                                                            ?.name && (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="px-1 py-0 text-[10px] font-normal"
                                                                        >
                                                                            Custom
                                                                            Name
                                                                        </Badge>
                                                                    )}
                                                            </div>
                                                            {item.name &&
                                                                item.name !==
                                                                    item.product
                                                                        ?.name && (
                                                                    <div className="line-clamp-1 text-[11px] text-muted-foreground">
                                                                        Catalog:{' '}
                                                                        {
                                                                            item
                                                                                .product
                                                                                ?.name
                                                                        }
                                                                    </div>
                                                                )}
                                                            <div className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
                                                                {item.effective_details ||
                                                                    item.product
                                                                        ?.details ||
                                                                    'No details provided'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="font-bold text-foreground">
                                                        {item.formatted_price}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-muted-foreground">
                                                    {item.product
                                                        ?.formatted_price ||
                                                        `${currencySymbol}${Number(item.product?.price || 0).toFixed(2)}`}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge
                                                        variant={
                                                            item.is_active
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {item.is_active
                                                            ? 'Visible in Shop'
                                                            : 'Hidden'}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {item.product?.slug && (
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                asChild
                                                                title="View on Customer Storefront"
                                                            >
                                                                <Link
                                                                    href={`/shops/${shop.slug}/products/${item.product.slug}`}
                                                                    target="_blank"
                                                                >
                                                                    <ExternalLink className="h-4 w-4" />
                                                                </Link>
                                                            </Button>
                                                        )}
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            asChild
                                                            title="Customize Price / Thumbnail"
                                                        >
                                                            <Link
                                                                href={`/shop/products/${item.id}/edit`}
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() =>
                                                                setDeleteTarget(
                                                                    {
                                                                        id: item.id,
                                                                        name:
                                                                            item
                                                                                .product
                                                                                ?.name ||
                                                                            'this product',
                                                                    },
                                                                )
                                                            }
                                                            title="Remove from Shop"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination links={products.links} />
                    </CardContent>
                </Card>

                <DeleteConfirmDialog
                    open={deleteTarget !== null}
                    onOpenChange={(open) => !open && setDeleteTarget(null)}
                    title="Remove Product from Shop"
                    description="Are you sure you want to remove this product from your shop's active listings?"
                    itemName={deleteTarget?.name}
                    warningNote="The product will only be unlisted from your shop. It will remain safe in the shared catalog."
                    confirmText="Remove from Shop"
                    onConfirm={confirmDelete}
                    loading={isDeleting}
                />
            </div>
        </>
    );
}

ShopProductsIndex.layout = ({ shop }: Props) => ({
    breadcrumbs: [
        { title: shop.name, href: '/shop/products' },
        { title: 'My Listed Products', href: '/shop/products' },
    ],
});
