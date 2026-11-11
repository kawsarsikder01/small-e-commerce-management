import { Head, Link, router } from '@inertiajs/react';
import { Edit, ExternalLink, Plus, Search, Store, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DeleteConfirmDialog } from '@/components/delete-confirm-dialog';
import { LoginAsOwnerDialog } from '@/components/login-as-owner-dialog';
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
import type { PaginatedData, Shop } from '@/types';

type Props = {
    shops: PaginatedData<Shop>;
    filters: {
        search?: string;
        is_active?: string;
    };
};

export default function AdminShopsIndex({ shops, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [deleteTarget, setDeleteTarget] = useState<{
        id: number;
        name: string;
    } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/shops',
            { search },
            { preserveState: true, replace: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setIsDeleting(true);
        router.delete(`/admin/shops/${deleteTarget.id}`, {
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Admin - Shop Management" />

            <div className="flex w-full flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Shop Management
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Create, configure, and manage e-commerce shops and
                            their assigned owners.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/shops/create">
                            <Plus className="mr-2 h-4 w-4" /> Create New Shop
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">
                            Registered Shops
                        </CardTitle>
                        <CardDescription>
                            Total {shops.total} shops registered across the
                            platform.
                        </CardDescription>
                        <form
                            onSubmit={handleSearch}
                            className="mt-2 flex w-full gap-2 sm:max-w-sm"
                        >
                            <div className="relative flex-1">
                                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search by shop name..."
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
                                        <th className="px-6 py-3">Shop</th>
                                        <th className="px-6 py-3">Owner</th>
                                        <th className="px-6 py-3">
                                            Products Listed
                                        </th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {shops.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="py-12 text-center"
                                            >
                                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                                                    <Store className="h-6 w-6 text-muted-foreground" />
                                                </div>
                                                <h3 className="mt-3 text-sm font-semibold">
                                                    No shops created yet
                                                </h3>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Provision a new shop and
                                                    assign it to a merchant.
                                                </p>
                                                <div className="mt-4">
                                                    <Button size="sm" asChild>
                                                        <Link href="/admin/shops/create">
                                                            <Plus className="mr-1.5 h-4 w-4" />{' '}
                                                            Create First Shop
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        shops.data.map((shop) => (
                                            <tr
                                                key={shop.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={
                                                                shop.formatted_logo ||
                                                                '/assets/images/placeholder.png'
                                                            }
                                                            alt={shop.name}
                                                            className="h-10 w-10 rounded-full border object-cover"
                                                        />
                                                        <div>
                                                            <div className="font-medium text-foreground">
                                                                {shop.name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                /shops/
                                                                {shop.slug}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-medium">
                                                        {shop.owner?.name ||
                                                            'Unassigned'}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {shop.owner?.email}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="font-semibold text-foreground">
                                                        {shop.shop_products_count ??
                                                            0}
                                                    </span>{' '}
                                                    products
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge
                                                        variant={
                                                            shop.is_active
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {shop.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {shop.owner && (
                                                            <LoginAsOwnerDialog
                                                                userId={
                                                                    shop.owner
                                                                        .id
                                                                }
                                                                userName={
                                                                    shop.owner
                                                                        .name
                                                                }
                                                                userEmail={
                                                                    shop.owner
                                                                        .email
                                                                }
                                                                shopName={
                                                                    shop.name
                                                                }
                                                            />
                                                        )}
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            asChild
                                                            title="View Public Storefront"
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <Link
                                                                href={`/shops/${shop.slug}`}
                                                                target="_blank"
                                                            >
                                                                <ExternalLink className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            asChild
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <Link
                                                                href={`/admin/shops/${shop.id}/edit`}
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            className="h-8 w-8 p-0"
                                                            onClick={() =>
                                                                setDeleteTarget(
                                                                    {
                                                                        id: shop.id,
                                                                        name: shop.name,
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
                        <Pagination links={shops.links} />
                    </CardContent>
                </Card>

                <DeleteConfirmDialog
                    open={deleteTarget !== null}
                    onOpenChange={(open) => !open && setDeleteTarget(null)}
                    title="Delete Shop"
                    description="Are you sure you want to delete this storefront? This action will remove the shop and all product assignments associated with it."
                    itemName={deleteTarget?.name}
                    warningNote="Warning: All custom pricing, shop configurations, and listed products for this shop will be permanently removed."
                    onConfirm={confirmDelete}
                    loading={isDeleting}
                />
            </div>
        </>
    );
}

AdminShopsIndex.layout = {
    breadcrumbs: [
        { title: 'Admin', href: '/admin/shops' },
        { title: 'Shop Management', href: '/admin/shops' },
    ],
};
