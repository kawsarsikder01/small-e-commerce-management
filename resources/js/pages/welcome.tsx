import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    ChevronRight,
    Layers,
    LogIn,
    Package,
    Search,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Store,
    Tag,
    UserPlus,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { dashboard, login, register } from '@/routes';
import type { Shop, ShopProduct } from '@/types';

type Props = {
    shops: Shop[];
    featuredProducts: ShopProduct[];
};

export default function Welcome({ shops, featuredProducts }: Props) {
    const page = usePage();
    const user = (
        page.props.auth as { user?: { name?: string; role?: string } }
    )?.user;
    const [searchQuery, setSearchQuery] = useState('');

    // Filtered lists based on instant search
    const filteredShops = useMemo(() => {
        if (!searchQuery.trim()) return shops;
        const q = searchQuery.toLowerCase();
        return shops.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.description && s.description.toLowerCase().includes(q)) ||
                (s.owner?.name && s.owner.name.toLowerCase().includes(q)),
        );
    }, [shops, searchQuery]);

    const filteredProducts = useMemo(() => {
        if (!searchQuery.trim()) return featuredProducts;
        const q = searchQuery.toLowerCase();
        return featuredProducts.filter(
            (p) =>
                (p.effective_name &&
                    p.effective_name.toLowerCase().includes(q)) ||
                (p.product?.name && p.product.name.toLowerCase().includes(q)) ||
                (p.shop?.name && p.shop.name.toLowerCase().includes(q)) ||
                (p.effective_details &&
                    p.effective_details.toLowerCase().includes(q)),
        );
    }, [featuredProducts, searchQuery]);

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary">
            <Head title="MiniMarket - Multi-Shop E-Commerce Marketplace" />

            {/* Navigation Bar */}
            <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md supports-backdrop-filter:bg-background/70">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/"
                            className="group flex items-center gap-2.5"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25 transition-transform group-hover:scale-105">
                                <Store className="h-5 w-5" />
                            </div>
                            <div>
                                <span className="text-lg font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary">
                                    MiniMarket
                                </span>
                                <span className="ml-2 hidden border-l pl-2 text-[11px] font-medium text-muted-foreground sm:inline-block">
                                    Multi-Shop Marketplace
                                </span>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <nav className="mr-4 hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
                            <a
                                href="#featured-products"
                                className="transition-colors hover:text-foreground"
                            >
                                Featured Products
                            </a>
                            <a
                                href="#shops"
                                className="transition-colors hover:text-foreground"
                            >
                                Active Shops
                            </a>
                            <a
                                href="#features"
                                className="transition-colors hover:text-foreground"
                            >
                                Why Us
                            </a>
                        </nav>

                        {user ? (
                            <div className="flex items-center gap-3">
                                <span className="hidden text-xs text-muted-foreground lg:inline-block">
                                    Signed in as{' '}
                                    <strong className="text-foreground">
                                        {user.name}
                                    </strong>{' '}
                                    ({user.role})
                                </span>
                                <Button
                                    size="sm"
                                    className="gap-1.5 rounded-xl shadow-xs"
                                    asChild
                                >
                                    <Link href={dashboard()}>
                                        Dashboard{' '}
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="rounded-xl text-xs sm:text-sm"
                                    asChild
                                >
                                    <Link href={login()}>
                                        <LogIn className="mr-1.5 h-3.5 w-3.5" />{' '}
                                        Sign in
                                    </Link>
                                </Button>
                                <Button
                                    size="sm"
                                    className="gap-1.5 rounded-xl text-xs shadow-xs shadow-primary/20 sm:text-sm"
                                    asChild
                                >
                                    <Link href={register()}>
                                        <UserPlus className="h-3.5 w-3.5" />{' '}
                                        Open Shop
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                {/* Ambient glow decoration */}
                <div
                    className="pointer-events-none absolute -top-40 left-1/2 -z-10 -translate-x-1/2 transform-gpu blur-3xl"
                    aria-hidden="true"
                >
                    <div className="aspect-[1155/678] w-[68rem] bg-gradient-to-tr from-primary/25 via-primary/10 to-transparent opacity-40 dark:opacity-20" />
                </div>

                <div className="container mx-auto max-w-4xl space-y-6 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary shadow-xs">
                        <Sparkles className="h-3.5 w-3.5" /> Independent
                        Storefronts & Shared Product Catalog
                    </div>

                    <h1 className="text-4xl leading-[1.12] font-black tracking-tight text-foreground sm:text-5xl md:text-6xl">
                        Discover Curated Shops & Unique Products
                    </h1>

                    <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                        Explore independent merchant storefronts with
                        shop-specific prices, custom collections, and local
                        inventories—all powered by a verified catalog.
                    </p>

                    {/* Quick Search Bar */}
                    <div className="mx-auto max-w-lg pt-2">
                        <div className="relative flex items-center">
                            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search products, shops, or categories..."
                                className="h-12 rounded-2xl border-muted-foreground/20 bg-background/90 pr-10 pl-10 text-sm shadow-sm backdrop-blur focus-visible:ring-primary"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 text-xs font-semibold text-muted-foreground hover:text-foreground"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <Button
                            size="lg"
                            className="gap-2 rounded-xl px-6 font-semibold shadow-md shadow-primary/25"
                            asChild
                        >
                            <a href="#featured-products">
                                <ShoppingBag className="h-4 w-4" /> Browse
                                Featured Products
                            </a>
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="gap-2 rounded-xl px-6"
                            asChild
                        >
                            <a href="#shops">
                                <Store className="h-4 w-4" /> Explore Shops
                            </a>
                        </Button>
                    </div>

                    {/* Stats Ribbon */}
                    <div className="mx-auto grid max-w-3xl grid-cols-2 gap-4 pt-10 sm:grid-cols-4">
                        <div className="flex flex-col items-center rounded-2xl border bg-card p-3 shadow-2xs">
                            <div className="flex items-center gap-1.5 text-xl font-bold text-primary sm:text-2xl">
                                <Store className="h-5 w-5" />
                                <span>{shops.length}</span>
                            </div>
                            <span className="mt-0.5 text-xs font-medium text-muted-foreground">
                                Active Stores
                            </span>
                        </div>
                        <div className="flex flex-col items-center rounded-2xl border bg-card p-3 shadow-2xs">
                            <div className="flex items-center gap-1.5 text-xl font-bold text-primary sm:text-2xl">
                                <Package className="h-5 w-5" />
                                <span>{featuredProducts.length}</span>
                            </div>
                            <span className="mt-0.5 text-xs font-medium text-muted-foreground">
                                Featured Items
                            </span>
                        </div>
                        <div className="flex flex-col items-center rounded-2xl border bg-card p-3 shadow-2xs">
                            <div className="flex items-center gap-1.5 text-xl font-bold text-emerald-600 sm:text-2xl dark:text-emerald-400">
                                <ShieldCheck className="h-5 w-5" />
                                <span>100%</span>
                            </div>
                            <span className="mt-0.5 text-xs font-medium text-muted-foreground">
                                Verified Merchants
                            </span>
                        </div>
                        <div className="flex flex-col items-center rounded-2xl border bg-card p-3 shadow-2xs">
                            <div className="flex items-center gap-1.5 text-xl font-bold text-primary sm:text-2xl">
                                <Tag className="h-5 w-5" />
                                <span>Direct</span>
                            </div>
                            <span className="mt-0.5 text-xs font-medium text-muted-foreground">
                                Merchant Pricing
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Shop Products Section (High-End Product Card Upgrades) */}
            <section
                id="featured-products"
                className="container mx-auto px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
            >
                <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
                            <Sparkles className="h-3.5 w-3.5" /> Handpicked
                            Collection
                        </div>
                        <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                            Featured Shop Products
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Curated items actively listed and priced by verified
                            merchant storefronts.
                        </p>
                    </div>

                    <span className="self-start rounded-full border bg-muted/60 px-3 py-1.5 text-xs font-medium text-muted-foreground sm:self-auto">
                        Showing {filteredProducts.length} of{' '}
                        {featuredProducts.length} products
                    </span>
                </div>

                {filteredProducts.length === 0 ? (
                    <Card className="rounded-2xl border-dashed py-14 text-center">
                        <CardContent className="space-y-3">
                            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground/60" />
                            <h3 className="text-lg font-bold">
                                No products found
                            </h3>
                            <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                                {searchQuery
                                    ? `No products match your search "${searchQuery}". Try different keywords.`
                                    : 'There are no active shop products available right now. Visit individual storefronts below.'}
                            </p>
                            {searchQuery && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSearchQuery('')}
                                    className="mt-2 rounded-xl"
                                >
                                    Clear search filter
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    /* Upgraded High-End Product Cards Grid */
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {filteredProducts.map((item) => {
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

                                        {/* Shop Badge (Top Left) */}
                                        {item.shop && (
                                            <Link
                                                href={`/shops/${item.shop.slug}`}
                                                className="absolute top-3 left-3 z-10 flex max-w-[70%] items-center gap-1.5 rounded-full border bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-md transition-all hover:bg-background hover:text-primary"
                                                title={`Shop: ${item.shop.name}`}
                                            >
                                                <Store className="h-3 w-3 shrink-0 text-primary" />
                                                <span className="truncate">
                                                    {item.shop.name}
                                                </span>
                                            </Link>
                                        )}

                                        {/* Tag / Custom Badge (Top Right) */}
                                        <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1">
                                            {hasCustomName ? (
                                                <span className="rounded-full bg-primary/95 px-2 py-0.5 text-[10px] font-bold text-primary-foreground shadow-xs backdrop-blur-md">
                                                    Custom Pick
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

                                        {/* Description preview */}
                                        <p className="mt-2 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-muted-foreground">
                                            {itemDetails ||
                                                'High quality item verified by merchant.'}
                                        </p>

                                        {/* Bottom Price & Action Row */}
                                        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                                                    Shop Price
                                                </span>
                                                <span className="text-xl font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary">
                                                    {item.formatted_price}
                                                </span>
                                            </div>

                                            {item.shop?.slug &&
                                                item.product?.slug && (
                                                    <Button
                                                        size="sm"
                                                        className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs transition-all group-hover:shadow-md"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={`/shops/${item.shop.slug}/products/${item.product.slug}`}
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
            </section>

            {/* Active Shops Directory Section */}
            <section
                id="shops"
                className="border-t bg-muted/20 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
            >
                <div className="container mx-auto">
                    <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
                                <Store className="h-3.5 w-3.5" /> Merchant
                                Directory
                            </div>
                            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                                Verified Merchant Stores
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Browse independent shops and support local
                                retailers directly.
                            </p>
                        </div>
                        <span className="self-start rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs sm:self-auto">
                            {filteredShops.length}{' '}
                            {filteredShops.length === 1
                                ? 'storefront open'
                                : 'storefronts open'}
                        </span>
                    </div>

                    {filteredShops.length === 0 ? (
                        <Card className="rounded-2xl border-dashed bg-background py-12 text-center">
                            <CardContent className="space-y-3">
                                <Store className="mx-auto h-12 w-12 text-muted-foreground/60" />
                                <h3 className="text-lg font-bold">
                                    No stores found
                                </h3>
                                <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                                    {searchQuery
                                        ? `No shop matching "${searchQuery}" was found.`
                                        : 'No active merchant shops are registered yet.'}
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {filteredShops.map((shop) => (
                                <div
                                    key={shop.id}
                                    className="group relative flex flex-col rounded-2xl border bg-card p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <img
                                                src={
                                                    shop.formatted_logo ||
                                                    '/assets/images/placeholder.png'
                                                }
                                                alt={shop.name}
                                                className="h-13 w-13 shrink-0 rounded-xl border-2 border-background object-cover shadow-xs ring-2 ring-muted transition-all group-hover:ring-primary/40"
                                            />
                                            <div className="min-w-0">
                                                <h3 className="truncate text-base font-bold text-foreground transition-colors group-hover:text-primary">
                                                    {shop.name}
                                                </h3>
                                                <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                    By{' '}
                                                    {shop.owner?.name ||
                                                        'Merchant'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <p className="mt-3 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-muted-foreground">
                                        {shop.description ||
                                            'Welcome to our shop storefront. Browse our catalog collection.'}
                                    </p>

                                    <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <Package className="h-3.5 w-3.5 text-primary" />
                                            <span>
                                                {shop.shop_products_count ?? 0}{' '}
                                                listed items
                                            </span>
                                        </div>

                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                            <span className="relative flex h-2 w-2">
                                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                                            </span>
                                            Open
                                        </span>
                                    </div>

                                    <div className="mt-auto pt-4">
                                        <Button
                                            size="sm"
                                            className="w-full gap-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-all group-hover:bg-primary group-hover:text-primary-foreground"
                                            asChild
                                        >
                                            <Link href={`/shops/${shop.slug}`}>
                                                Visit Storefront{' '}
                                                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Platform Feature Overview (Bento Grid) */}
            <section
                id="features"
                className="border-t bg-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
            >
                <div className="container mx-auto max-w-5xl">
                    <div className="mb-12 space-y-2 text-center">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
                            <ShieldCheck className="h-4 w-4" /> Why MiniMarket
                        </div>
                        <h2 className="text-3xl font-extrabold tracking-tight">
                            Built for Merchants & Customers Alike
                        </h2>
                        <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
                            A modern platform designed to eliminate the friction
                            of e-commerce store operations.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div className="group rounded-2xl border bg-card p-6 shadow-xs transition-shadow hover:shadow-md">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                                <Layers className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-lg font-bold">
                                Centralized Catalog
                            </h3>
                            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                Shop owners don't have to photograph or create
                                products from scratch. Browse the global
                                platform catalog and add items to your shop in 1
                                click.
                            </p>
                        </div>

                        <div className="group rounded-2xl border bg-card p-6 shadow-xs transition-shadow hover:shadow-md">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                                <Store className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-lg font-bold">
                                Merchant Autonomy
                            </h3>
                            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                Full freedom over your selling price, bulk
                                profit adjustments, custom product titles,
                                personalized descriptions, and shop branding.
                            </p>
                        </div>

                        <div className="group rounded-2xl border bg-card p-6 shadow-xs transition-shadow hover:shadow-md">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                                <ShieldCheck className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-lg font-bold">
                                Admin Governed
                            </h3>
                            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                Platform administrators ensure catalog quality,
                                verify merchants, monitor shops, and provide a
                                secure marketplace ecosystem for all users.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Merchant CTA Callout Banner */}
            <section className="border-t bg-gradient-to-r from-primary/10 via-primary/5 to-muted/30 px-4 py-14 sm:px-6 lg:px-8">
                <div className="container mx-auto max-w-4xl space-y-4 text-center">
                    <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                        Ready to Start Selling Online?
                    </h2>
                    <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
                        Register as a Shop Owner today. Pick products from our
                        shared catalog, set your own profit margins, and launch
                        your storefront in minutes.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <Button
                            size="lg"
                            className="gap-2 rounded-xl px-7 font-semibold shadow-md shadow-primary/20"
                            asChild
                        >
                            <Link href={register()}>
                                <UserPlus className="h-4 w-4" /> Open Your Shop
                                Now
                            </Link>
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="gap-2 rounded-xl px-6"
                            asChild
                        >
                            <Link href={login()}>
                                Merchant Login{' '}
                                <ChevronRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="mt-auto border-t bg-background px-4 py-8 text-center text-xs text-muted-foreground sm:px-6">
                <div className="container mx-auto flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-primary" />
                        <span className="font-bold text-foreground">
                            MiniMarket
                        </span>
                        <span>
                            &copy; {new Date().getFullYear()} Multi-Shop
                            E-Commerce Management.
                        </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                        <Link
                            href="/login"
                            className="transition-colors hover:text-foreground"
                        >
                            Merchant Portal
                        </Link>
                        <span>&bull;</span>
                        <Link
                            href="/register"
                            className="transition-colors hover:text-foreground"
                        >
                            Become a Seller
                        </Link>
                        <span>&bull;</span>
                        <a
                            href="#shops"
                            className="transition-colors hover:text-foreground"
                        >
                            Directory
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
