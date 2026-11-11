import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    Filter,
    Layers,
    Plus,
    RotateCcw,
    Search,
    Store,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BulkAddDialog } from '@/components/bulk-add-dialog';
import { Pagination } from '@/components/pagination';
import { useCurrency } from '@/hooks/use-currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
import type { PaginatedData, Product, Shop } from '@/types';

type Props = {
    shop: Shop;
    catalog: PaginatedData<Product>;
    available_count?: number;
    filters: {
        search?: string;
        exclude_added?: string;
        status?: string;
    };
};

export default function ShopCatalogIndex({
    shop,
    catalog,
    available_count = 0,
    filters,
}: Props) {
    const { currencySymbol } = useCurrency();
    const initialStatus =
        filters.status || (filters.exclude_added ? 'available' : 'all');
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState<
        'all' | 'available' | 'added'
    >((initialStatus as 'all' | 'available' | 'added') || 'all');

    // Multi-select bulk state
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [isBulkDialogOpen, setIsBulkDialogOpen] = useState<boolean>(false);
    const [isAllAvailable, setIsAllAvailable] = useState<boolean>(false);

    // Sync state when props change
    useEffect(() => {
        const nextStatus =
            filters.status || (filters.exclude_added ? 'available' : 'all');
        setStatusFilter((nextStatus as 'all' | 'available' | 'added') || 'all');
        setSearch(filters.search || '');
    }, [filters.status, filters.exclude_added, filters.search]);

    // Only products that are NOT yet added to the shop can be selected for import
    const selectableProductsOnPage = catalog.data.filter(
        (p) => !p.is_added_to_shop,
    );
    const isAllPageSelected =
        selectableProductsOnPage.length > 0 &&
        selectableProductsOnPage.every((p) => selectedIds.includes(p.id));

    const handleToggleSelectAllPage = (checked: boolean) => {
        if (checked) {
            const pageIds = selectableProductsOnPage.map((p) => p.id);
            setSelectedIds((prev) =>
                Array.from(new Set([...prev, ...pageIds])),
            );
        } else {
            const pageIdSet = new Set(
                selectableProductsOnPage.map((p) => p.id),
            );
            setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
        }
    };

    const handleToggleSelectOne = (product: Product) => {
        if (product.is_added_to_shop) {
            return; // Cannot select already imported product
        }
        setSelectedIds((prev) =>
            prev.includes(product.id)
                ? prev.filter((item) => item !== product.id)
                : [...prev, product.id],
        );
    };

    // Custom price dialog state
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(
        null,
    );

    const { data, setData, post, processing, reset } = useForm({
        product_id: '',
        name: '',
        price: '',
        details: '',
        is_active: true,
    });

    const applyFilter = (newSearch: string, newStatus: string) => {
        router.get(
            '/shop/catalog',
            {
                search: newSearch || undefined,
                status: newStatus !== 'all' ? newStatus : undefined,
                exclude_added: newStatus === 'available' ? '1' : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilter(search, statusFilter);
    };

    const handleStatusChange = (newStatus: 'all' | 'available' | 'added') => {
        setStatusFilter(newStatus);
        applyFilter(search, newStatus);
    };

    const handleResetFilters = () => {
        setSearch('');
        setStatusFilter('all');
        router.get('/shop/catalog', {}, { preserveState: true, replace: true });
    };

    const handleOpenAddModal = (product: Product) => {
        setSelectedProduct(product);
        setData({
            product_id: String(product.id),
            name: product.name,
            price: Number(product.price).toFixed(2),
            details: product.details || '',
            is_active: true,
        });
    };

    const handleResetAllToDefaults = () => {
        if (!selectedProduct) return;
        setData({
            product_id: String(selectedProduct.id),
            name: selectedProduct.name,
            price: Number(selectedProduct.price).toFixed(2),
            details: selectedProduct.details || '',
            is_active: true,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/shop/catalog/add', {
            onSuccess: () => {
                setSelectedProduct(null);
                reset();
            },
        });
    };

    const isFiltered = Boolean(search || statusFilter !== 'all');

    return (
        <>
            <Head title={`Shared Catalog - ${shop.name}`} />

            <div className="flex w-full flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Shared Product Catalog
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Browse products created across the platform and add
                            them to {shop.name}.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-1.5"
                            asChild
                        >
                            <Link href="/shop/products">
                                <ArrowLeft className="h-4 w-4" /> Back to My
                                Shop
                            </Link>
                        </Button>

                        {selectedIds.length > 0 ? (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                    setIsAllAvailable(false);
                                    setIsBulkDialogOpen(true);
                                }}
                                className="h-9 gap-1.5"
                            >
                                <Layers className="h-4 w-4 text-primary" />
                                Bulk Add to Shop ({selectedIds.length})
                            </Button>
                        ) : available_count > 0 ? (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                    setIsAllAvailable(true);
                                    setIsBulkDialogOpen(true);
                                }}
                                className="h-9 gap-1.5"
                            >
                                <Layers className="h-4 w-4 text-primary" />
                                Bulk Add All Available ({available_count})
                            </Button>
                        ) : null}

                        <Button size="sm" className="h-9 gap-1.5" asChild>
                            <Link href="/shop/products/create">
                                <Plus className="h-4 w-4" /> Create & Add New
                                Product
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Filters Card */}
                <Card>
                    <CardHeader className="flex flex-col gap-4 pb-4">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            {/* Search Bar */}
                            <form
                                onSubmit={handleSearch}
                                className="flex max-w-md flex-1 gap-2"
                            >
                                <div className="relative flex-1">
                                    <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="text"
                                        placeholder="Search by product name or details..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        className="pl-9"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearch('');
                                                applyFilter('', statusFilter);
                                            }}
                                            className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                                <Button type="submit" variant="secondary">
                                    Search
                                </Button>
                            </form>

                            {/* Status Filter Tabs & Checkbox */}
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="flex w-fit items-center gap-1.5 rounded-lg border bg-muted/60 p-1">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleStatusChange('all')
                                        }
                                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                                            statusFilter === 'all'
                                                ? 'bg-background text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        All Products
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleStatusChange('available')
                                        }
                                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                                            statusFilter === 'available'
                                                ? 'bg-background text-primary shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Available to Add
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleStatusChange('added')
                                        }
                                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                                            statusFilter === 'added'
                                                ? 'bg-background text-emerald-600 shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        In My Shop
                                    </button>
                                </div>

                                <label
                                    htmlFor="hide-added-checkbox"
                                    className="flex cursor-pointer items-center gap-2 py-1 text-xs font-medium text-foreground transition-colors select-none hover:text-primary"
                                >
                                    <Checkbox
                                        id="hide-added-checkbox"
                                        checked={statusFilter === 'available'}
                                        onCheckedChange={(checked) =>
                                            handleStatusChange(
                                                checked ? 'available' : 'all',
                                            )
                                        }
                                    />
                                    <span>
                                        Hide products already added to my shop
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* Filter Status Feedback Bar */}
                        {isFiltered && (
                            <div className="flex items-center justify-between gap-2 border-t pt-2 text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <Filter className="h-3.5 w-3.5 text-primary" />
                                    <span>
                                        Active filters:{' '}
                                        {statusFilter !== 'all' && (
                                            <strong>
                                                Status:{' '}
                                                {statusFilter === 'available'
                                                    ? 'Available to Add'
                                                    : 'In My Shop'}
                                            </strong>
                                        )}
                                        {statusFilter !== 'all' &&
                                            search &&
                                            ', '}
                                        {search && (
                                            <strong>Search: "{search}"</strong>
                                        )}{' '}
                                        (Showing {catalog.total}{' '}
                                        {catalog.total === 1
                                            ? 'product'
                                            : 'products'}
                                        )
                                    </span>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleResetFilters}
                                    className="h-6 px-2 text-xs text-destructive hover:bg-destructive/10"
                                >
                                    <RotateCcw className="mr-1 h-3 w-3" /> Reset
                                    Filter
                                </Button>
                            </div>
                        )}

                        {/* Bulk Selection Action Bar Banner */}
                        {selectedIds.length > 0 && (
                            <div className="flex animate-in flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/10 p-3 text-xs fade-in">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge className="bg-primary px-2 py-0.5 font-semibold text-primary-foreground">
                                        {selectedIds.length}{' '}
                                        {selectedIds.length === 1
                                            ? 'product'
                                            : 'products'}{' '}
                                        selected
                                    </Badge>
                                    <span className="hidden text-muted-foreground sm:inline">
                                        Selected items from catalog ready to
                                        import
                                    </span>
                                    {available_count > selectedIds.length && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsAllAvailable(true);
                                                setIsBulkDialogOpen(true);
                                            }}
                                            className="ml-1 cursor-pointer font-medium text-primary underline hover:text-primary/80"
                                        >
                                            or import all {available_count}{' '}
                                            available products
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setSelectedIds([])}
                                        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                                    >
                                        Clear Selection
                                    </Button>

                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => {
                                            setIsAllAvailable(false);
                                            setIsBulkDialogOpen(true);
                                        }}
                                        className="h-7 gap-1.5 px-3 text-xs font-semibold shadow-xs"
                                    >
                                        <Layers className="h-3.5 w-3.5" /> Bulk
                                        Add to Shop ({selectedIds.length})
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardHeader>

                    {/* Table View */}
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/50 text-xs font-medium text-muted-foreground uppercase">
                                    <tr>
                                        <th className="w-10 px-4 py-3">
                                            <Checkbox
                                                checked={isAllPageSelected}
                                                disabled={
                                                    selectableProductsOnPage.length ===
                                                    0
                                                }
                                                onCheckedChange={(checked) =>
                                                    handleToggleSelectAllPage(
                                                        Boolean(checked),
                                                    )
                                                }
                                                aria-label="Select all available products on page"
                                                title={
                                                    selectableProductsOnPage.length ===
                                                    0
                                                        ? 'All products on this page are already in your shop'
                                                        : 'Select all available products on this page'
                                                }
                                            />
                                        </th>
                                        <th className="px-6 py-3">Product</th>
                                        <th className="px-6 py-3">
                                            Catalog Base Price
                                        </th>
                                        <th className="px-6 py-3">
                                            Created By
                                        </th>
                                        <th className="px-6 py-3">
                                            Status in My Shop
                                        </th>
                                        <th className="px-6 py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {catalog.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="py-12 text-center"
                                            >
                                                <div className="mx-auto max-w-sm space-y-3">
                                                    <Layers className="mx-auto h-10 w-10 text-muted-foreground" />
                                                    <h3 className="font-semibold text-foreground">
                                                        No products found
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground">
                                                        {statusFilter ===
                                                        'added'
                                                            ? 'You have not added any shared catalog products to your shop yet.'
                                                            : statusFilter ===
                                                                'available'
                                                              ? 'All shared catalog products are already added to your shop!'
                                                              : 'No products match your search query.'}
                                                    </p>
                                                    {isFiltered && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={
                                                                handleResetFilters
                                                            }
                                                            className="mt-2 text-xs"
                                                        >
                                                            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />{' '}
                                                            Show All Catalog
                                                            Products
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        catalog.data.map((product) => (
                                            <tr
                                                key={product.id}
                                                className={`transition-colors hover:bg-muted/30 ${
                                                    selectedIds.includes(
                                                        product.id,
                                                    )
                                                        ? 'bg-primary/5'
                                                        : ''
                                                }`}
                                            >
                                                <td className="w-10 px-4 py-4">
                                                    {product.is_added_to_shop ? (
                                                        <div
                                                            className="flex size-4 cursor-not-allowed items-center justify-center rounded-[4px] border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                            title="Already imported into your shop (cannot be re-imported)"
                                                        >
                                                            <Check className="size-3" />
                                                        </div>
                                                    ) : (
                                                        <Checkbox
                                                            checked={selectedIds.includes(
                                                                product.id,
                                                            )}
                                                            onCheckedChange={() =>
                                                                handleToggleSelectOne(
                                                                    product,
                                                                )
                                                            }
                                                            aria-label={`Select ${product.name}`}
                                                        />
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={
                                                                product.formatted_thumbnail ||
                                                                '/assets/images/placeholder.png'
                                                            }
                                                            alt={product.name}
                                                            className="h-12 w-12 shrink-0 rounded-md border bg-muted object-cover"
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="max-w-xs truncate font-semibold text-foreground sm:max-w-md">
                                                                {product.name}
                                                            </div>
                                                            <div className="line-clamp-1 max-w-xs text-xs text-muted-foreground sm:max-w-md">
                                                                {product.details ||
                                                                    'No catalog description.'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 font-mono font-semibold text-foreground">
                                                    {product.formatted_price ||
                                                        `${currencySymbol}${Number(product.price).toFixed(2)}`}
                                                </td>

                                                <td className="px-6 py-4 text-xs text-muted-foreground">
                                                    {product.created_by_user ? (
                                                        <span className="font-medium text-foreground">
                                                            {
                                                                product
                                                                    .created_by_user
                                                                    .name
                                                            }
                                                        </span>
                                                    ) : (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-[10px]"
                                                        >
                                                            System Catalog
                                                        </Badge>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    {product.is_added_to_shop ? (
                                                        <Badge className="gap-1 border border-emerald-500/30 bg-emerald-500/15 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                                            <Check className="h-3 w-3" />{' '}
                                                            In My Shop
                                                        </Badge>
                                                    ) : (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-xs text-muted-foreground"
                                                        >
                                                            Available to Add
                                                        </Badge>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    {product.is_added_to_shop ? (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 gap-1 text-xs"
                                                            asChild
                                                        >
                                                            <Link href="/shop/products">
                                                                Manage in Shop
                                                            </Link>
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            size="sm"
                                                            className="h-8 gap-1.5 text-xs font-semibold shadow-xs"
                                                            onClick={() =>
                                                                handleOpenAddModal(
                                                                    product,
                                                                )
                                                            }
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />{' '}
                                                            Add to My Shop
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination links={catalog.links} />
                    </CardContent>
                </Card>

                {/* Add to My Shop Dialog (Expanded & Customizable) */}
                {selectedProduct && (
                    <Dialog
                        open={selectedProduct !== null}
                        onOpenChange={(open) =>
                            !open && setSelectedProduct(null)
                        }
                    >
                        <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-2xl">
                            <DialogHeader className="gap-1.5 border-b pb-3">
                                <div className="flex items-center gap-2">
                                    <Badge
                                        variant="secondary"
                                        className="gap-1 text-xs"
                                    >
                                        <Store className="h-3.5 w-3.5" />{' '}
                                        {shop.name}
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className="text-xs text-muted-foreground"
                                    >
                                        Shared Catalog Import
                                    </Badge>
                                </div>
                                <DialogTitle className="text-xl font-bold tracking-tight">
                                    Add to My Shop
                                </DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground sm:text-sm">
                                    Configure how this product appears and sells
                                    in your shop. You can keep the default
                                    catalog values or customize the name, price,
                                    and details.
                                </DialogDescription>
                            </DialogHeader>

                            {/* Catalog Reference Summary Card */}
                            <div className="mt-1 flex flex-col items-start justify-between gap-3 rounded-lg border bg-muted/30 p-3.5 sm:flex-row sm:items-center">
                                <div className="flex min-w-0 items-center gap-3">
                                    <img
                                        src={
                                            selectedProduct.formatted_thumbnail ||
                                            '/assets/images/placeholder.png'
                                        }
                                        alt={selectedProduct.name}
                                        className="h-14 w-14 shrink-0 rounded-md border bg-muted object-cover"
                                    />
                                    <div className="min-w-0">
                                        <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                                            Catalog Source
                                        </span>
                                        <div className="max-w-xs truncate text-sm font-semibold text-foreground sm:max-w-sm">
                                            {selectedProduct.name}
                                        </div>
                                        <div className="font-mono text-xs text-muted-foreground">
                                            Catalog Base Price:{' '}
                                            <strong className="text-foreground">
                                                {selectedProduct.formatted_price ||
                                                    `${currencySymbol}${Number(selectedProduct.price).toFixed(2)}`}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleResetAllToDefaults}
                                    className="h-7 shrink-0 gap-1.5 self-end text-xs sm:self-center"
                                    title="Reset name, price, and details back to the shared catalog defaults"
                                >
                                    <RotateCcw className="h-3 w-3" /> Reset to
                                    Defaults
                                </Button>
                            </div>

                            <form
                                onSubmit={handleAddSubmit}
                                className="space-y-5 pt-2"
                            >
                                {/* Product Name */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="modal_name"
                                            className="text-sm font-semibold"
                                        >
                                            Product Name in Your Shop
                                        </Label>
                                        {data.name !== selectedProduct.name && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'name',
                                                        selectedProduct.name,
                                                    )
                                                }
                                                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                            >
                                                <RotateCcw className="h-3 w-3" />{' '}
                                                Revert to Default Name
                                            </button>
                                        )}
                                    </div>
                                    <Input
                                        id="modal_name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        placeholder={selectedProduct.name}
                                        className="h-10 text-sm"
                                    />
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>
                                            Leave as default (
                                            {selectedProduct.name}) or enter a
                                            custom title for your shop.
                                        </span>
                                        {data.name &&
                                            data.name !==
                                                selectedProduct.name && (
                                                <span className="text-[11px] font-medium text-primary">
                                                    Custom name active
                                                </span>
                                            )}
                                    </div>
                                </div>

                                {/* Selling Price & Quick Margin Helpers */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="modal_price"
                                            className="text-sm font-semibold"
                                        >
                                            Your Selling Price ({currencySymbol}
                                            ){' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        {Number(data.price) !==
                                            Number(selectedProduct.price) && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'price',
                                                        Number(
                                                            selectedProduct.price,
                                                        ).toFixed(2),
                                                    )
                                                }
                                                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                            >
                                                <RotateCcw className="h-3 w-3" />{' '}
                                                Use Base Price (
                                                {selectedProduct.formatted_price ||
                                                    `${currencySymbol}${Number(selectedProduct.price).toFixed(2)}`}
                                                )
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
                                        <div className="relative sm:col-span-5">
                                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
                                                <span className="text-xs font-semibold text-muted-foreground">
                                                    {currencySymbol}
                                                </span>
                                            </div>
                                            <Input
                                                id="modal_price"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.price}
                                                onChange={(e) =>
                                                    setData(
                                                        'price',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-10 pl-8 font-mono text-base font-semibold"
                                                required
                                            />
                                        </div>

                                        {/* Quick Presets */}
                                        <div className="flex flex-wrap items-center gap-1.5 sm:col-span-7">
                                            <span className="mr-1 text-xs text-muted-foreground">
                                                Presets:
                                            </span>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 px-2 text-xs"
                                                onClick={() =>
                                                    setData(
                                                        'price',
                                                        Number(
                                                            selectedProduct.price,
                                                        ).toFixed(2),
                                                    )
                                                }
                                            >
                                                Base (
                                                {selectedProduct.formatted_price ||
                                                    `${currencySymbol}${Number(selectedProduct.price).toFixed(2)}`}
                                                )
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 px-2 text-xs"
                                                onClick={() =>
                                                    setData(
                                                        'price',
                                                        (
                                                            Math.round(
                                                                Number(
                                                                    selectedProduct.price,
                                                                ) *
                                                                    1.1 *
                                                                    100,
                                                            ) / 100
                                                        ).toFixed(2),
                                                    )
                                                }
                                            >
                                                +10%
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 px-2 text-xs"
                                                onClick={() =>
                                                    setData(
                                                        'price',
                                                        (
                                                            Math.round(
                                                                Number(
                                                                    selectedProduct.price,
                                                                ) *
                                                                    1.2 *
                                                                    100,
                                                            ) / 100
                                                        ).toFixed(2),
                                                    )
                                                }
                                            >
                                                +20%
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 px-2 text-xs"
                                                onClick={() =>
                                                    setData(
                                                        'price',
                                                        (
                                                            Math.round(
                                                                (Number(
                                                                    selectedProduct.price,
                                                                ) +
                                                                    5) *
                                                                    100,
                                                            ) / 100
                                                        ).toFixed(2),
                                                    )
                                                }
                                            >
                                                +{currencySymbol}5
                                            </Button>
                                        </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Catalog base price is{' '}
                                        {selectedProduct.formatted_price ||
                                            `${currencySymbol}${Number(selectedProduct.price).toFixed(2)}`}
                                        . Sell at default base price or
                                        customize your margin.
                                    </p>
                                </div>

                                {/* Details / Description */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="modal_details"
                                            className="text-sm font-semibold"
                                        >
                                            Shop Product Details & Description
                                        </Label>
                                        {data.details !==
                                            (selectedProduct.details || '') && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'details',
                                                        selectedProduct.details ||
                                                            '',
                                                    )
                                                }
                                                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                            >
                                                <RotateCcw className="h-3 w-3" />{' '}
                                                Revert to Default Details
                                            </button>
                                        )}
                                    </div>
                                    <textarea
                                        id="modal_details"
                                        rows={4}
                                        value={data.details}
                                        onChange={(e) =>
                                            setData('details', e.target.value)
                                        }
                                        className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm leading-relaxed placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                        placeholder="Customize description, warranty terms, or delivery policies for your shop..."
                                    />
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>
                                            Pre-filled with default catalog
                                            specifications. Customize or keep
                                            as-is.
                                        </span>
                                        {data.details &&
                                            data.details !==
                                                (selectedProduct.details ||
                                                    '') && (
                                                <span className="text-[11px] font-medium text-primary">
                                                    Custom details active
                                                </span>
                                            )}
                                    </div>
                                </div>

                                {/* Storefront Visibility Toggle */}
                                <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
                                    <Checkbox
                                        id="modal_is_active"
                                        checked={data.is_active}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_active',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <div className="space-y-0.5">
                                        <Label
                                            htmlFor="modal_is_active"
                                            className="cursor-pointer text-sm font-medium"
                                        >
                                            Publish immediately to your
                                            storefront
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            When enabled, customers can view and
                                            buy this product on your shop
                                            immediately.
                                        </p>
                                    </div>
                                </div>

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
                                        disabled={processing}
                                        className="min-w-[140px] gap-1.5"
                                    >
                                        {processing && <Spinner />}
                                        {processing
                                            ? 'Adding to Shop...'
                                            : 'Add to My Shop'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}

                {/* Bulk Add Products Dialog */}
                <BulkAddDialog
                    open={isBulkDialogOpen}
                    onOpenChange={setIsBulkDialogOpen}
                    shop={shop}
                    selectedIds={selectedIds}
                    isAllAvailable={isAllAvailable}
                    availableCount={available_count}
                    onSuccess={() => setSelectedIds([])}
                />
            </div>
        </>
    );
}

ShopCatalogIndex.layout = ({ shop }: Props) => ({
    breadcrumbs: [
        { title: shop.name, href: '/shop/products' },
        { title: 'Shared Product Catalog', href: '/shop/catalog' },
    ],
});
