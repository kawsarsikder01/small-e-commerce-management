import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CheckCircle2, Package } from 'lucide-react';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { PaginatedData, Shop, ShopProduct } from '@/types';

type Props = {
    shop: Shop;
    products: PaginatedData<ShopProduct>;
};

export default function CustomerShop({ shop, products }: Props) {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Head title={`${shop.name} - Storefront`} />

            {/* Shop Header */}
            <header className="border-b bg-background/95 backdrop-blur">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/">
                            <ArrowLeft className="mr-1.5 h-4 w-4" /> All Shops
                        </Link>
                    </Button>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                            Storefront
                        </Badge>
                    </div>
                </div>
            </header>

            {/* Shop Banner */}
            <section className="border-b bg-muted/40 px-4 py-10 sm:px-6 lg:px-8">
                <div className="container mx-auto">
                    <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
                        <img
                            src={
                                shop.formatted_logo ||
                                '/assets/images/placeholder.png'
                            }
                            alt={shop.name}
                            className="h-24 w-24 shrink-0 rounded-full border-2 object-cover shadow-sm"
                        />
                        <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                                <h1 className="text-3xl font-extrabold tracking-tight">
                                    {shop.name}
                                </h1>
                                <Badge
                                    variant={
                                        shop.is_active ? 'default' : 'secondary'
                                    }
                                >
                                    {shop.is_active
                                        ? 'Verified Store'
                                        : 'Inactive'}
                                </Badge>
                            </div>
                            <p className="max-w-3xl text-sm text-muted-foreground">
                                {shop.description ||
                                    'Welcome to our official shop. Explore our catalog below.'}
                            </p>
                            <div className="pt-1 text-xs text-muted-foreground">
                                Managed by:{' '}
                                <strong className="text-foreground">
                                    {shop.owner?.name || 'Shop Merchant'}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Shop Assigned Products */}
            <main className="container mx-auto flex-1 px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight">
                            Available Products
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Products listed directly by {shop.name}.
                        </p>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                        {products.total}{' '}
                        {products.total === 1 ? 'item' : 'items'} available
                    </span>
                </div>

                {products.data.length === 0 ? (
                    <Card className="py-16 text-center">
                        <CardContent className="space-y-3">
                            <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                            <h3 className="text-lg font-semibold">
                                No products in this shop yet
                            </h3>
                            <p className="mx-auto max-w-md text-sm text-muted-foreground">
                                The merchant has not listed any products in
                                their storefront. Please check back later.
                            </p>
                            <div className="pt-2">
                                <Button variant="outline" asChild>
                                    <Link href="/">Browse Other Shops</Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {products.data.map((item) => {
                            const displayName =
                                item.effective_name ||
                                item.name ||
                                item.product?.name ||
                                'Product';
                            const hasCustomName = Boolean(
                                item.name && item.name !== item.product?.name,
                            );
                            const itemDetails =
                                item.effective_details || item.product?.details;

                            return (
                                <div
                                    key={item.id}
                                    className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
                                >
                                    {/* Thumbnail Area with Floating Badges */}
                                    <div className="relative aspect-square w-full overflow-hidden bg-muted/40">
                                        <img
                                            src={
                                                item.formatted_thumbnail ||
                                                '/assets/images/placeholder.png'
                                            }
                                            alt={displayName}
                                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                                            loading="lazy"
                                        />

                                        {/* Subtle image gradient overlay */}
                                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                                        {/* Badges */}
                                        <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1">
                                            {item.thumbnail ? (
                                                <span className="rounded-full bg-primary/95 px-2 py-0.5 text-[10px] font-bold text-primary-foreground shadow-xs backdrop-blur-md">
                                                    Shop Exclusive
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 rounded-full bg-emerald-500/95 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-md">
                                                    <CheckCircle2 className="h-2.5 w-2.5" />{' '}
                                                    In Stock
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="flex flex-1 flex-col p-5">
                                        {/* Product Title */}
                                        <div className="min-h-[2.75rem]">
                                            <h3 className="line-clamp-2 text-base leading-snug font-bold text-foreground transition-colors group-hover:text-primary">
                                                {displayName}
                                            </h3>
                                            {hasCustomName &&
                                                item.product?.name && (
                                                    <span className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                                                        Catalog:{' '}
                                                        {item.product.name}
                                                    </span>
                                                )}
                                        </div>

                                        {/* Description */}
                                        <p className="mt-2 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-muted-foreground">
                                            {itemDetails ||
                                                'High quality item verified by merchant.'}
                                        </p>

                                        {/* Price & Action Row */}
                                        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                                                    Price
                                                </span>
                                                <span className="text-xl font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary">
                                                    {item.formatted_price}
                                                </span>
                                            </div>

                                            {item.product?.slug && (
                                                <Button
                                                    size="sm"
                                                    className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs transition-all group-hover:shadow-md"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/shops/${shop.slug}/products/${item.product.slug}`}
                                                    >
                                                        View{' '}
                                                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                <Pagination links={products.links} />
            </main>

            {/* Footer */}
            <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground sm:px-6">
                <p>
                    Shopping on {shop.name} &bull; Powered by MiniMarket
                    Multi-Shop Platform
                </p>
            </footer>
        </div>
    );
}
