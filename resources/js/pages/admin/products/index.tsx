import { Head, Link, router } from '@inertiajs/react';
import { Edit, Package, Plus, Search, Trash2 } from 'lucide-react';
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
import type { PaginatedData, Product } from '@/types';

type Props = {
    products: PaginatedData<Product>;
    filters: {
        search?: string;
        is_active?: string;
    };
};

export default function AdminProductsIndex({ products, filters }: Props) {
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
            '/admin/products',
            { search },
            { preserveState: true, replace: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setIsDeleting(true);
        router.delete(`/admin/products/${deleteTarget.id}`, {
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Admin - Shared Product Catalog" />

            <div className="flex w-full flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Shared Product Catalog
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage the global catalog of products available for
                            shops to list.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/products/create">
                            <Plus className="mr-2 h-4 w-4" /> Add Catalog
                            Product
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">
                            Catalog Products
                        </CardTitle>
                        <CardDescription>
                            Total {products.total} products registered in the
                            global catalog.
                        </CardDescription>
                        <form
                            onSubmit={handleSearch}
                            className="mt-2 flex w-full gap-2 sm:max-w-sm"
                        >
                            <div className="relative flex-1">
                                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search by name or details..."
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
                                            Base Price
                                        </th>
                                        <th className="px-6 py-3">
                                            Created By
                                        </th>
                                        <th className="px-6 py-3">Status</th>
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
                                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                                                    <Package className="h-6 w-6 text-muted-foreground" />
                                                </div>
                                                <h3 className="mt-3 text-sm font-semibold">
                                                    No catalog products yet
                                                </h3>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Get started by creating the
                                                    first item in the shared
                                                    catalog.
                                                </p>
                                                <div className="mt-4">
                                                    <Button size="sm" asChild>
                                                        <Link href="/admin/products/create">
                                                            <Plus className="mr-1.5 h-4 w-4" />{' '}
                                                            Add Catalog Product
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        products.data.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={
                                                                product.formatted_thumbnail ||
                                                                '/assets/images/placeholder.png'
                                                            }
                                                            alt={product.name}
                                                            className="h-10 w-10 rounded-md border object-cover"
                                                        />
                                                        <div>
                                                            <div className="font-medium text-foreground">
                                                                {product.name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {product.slug}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-medium">
                                                    {product.formatted_price ||
                                                        `${currencySymbol}${Number(product.price).toFixed(2)}`}
                                                </td>
                                                <td className="px-6 py-4 text-xs text-muted-foreground">
                                                    {product.created_by_user ? (
                                                        <span>
                                                            {
                                                                product
                                                                    .created_by_user
                                                                    .name
                                                            }{' '}
                                                            (
                                                            {
                                                                product
                                                                    .created_by_user
                                                                    .role
                                                            }
                                                            )
                                                        </span>
                                                    ) : (
                                                        <span className="italic">
                                                            System / Admin
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge
                                                        variant={
                                                            product.is_active
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {product.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={`/admin/products/${product.id}/edit`}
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
                                                                        id: product.id,
                                                                        name: product.name,
                                                                    },
                                                                )
                                                            }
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
                    title="Delete Catalog Product"
                    description="Are you sure you want to delete this product from the global catalog? It will no longer be available for shops to list."
                    itemName={deleteTarget?.name}
                    warningNote="This product will be permanently removed from the shared catalog."
                    onConfirm={confirmDelete}
                    loading={isDeleting}
                />
            </div>
        </>
    );
}

AdminProductsIndex.layout = {
    breadcrumbs: [
        { title: 'Admin', href: '/admin/products' },
        { title: 'Shared Catalog', href: '/admin/products' },
    ],
};
