import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { Product, Shop, ShopProduct } from '@/types';

type Props = {
    shop: Shop;
    product: Product;
    shopProduct: ShopProduct;
};

export default function CustomerProductShow({
    shop,
    product,
    shopProduct,
}: Props) {
    const effectiveThumbnail =
        shopProduct.formatted_thumbnail ||
        product.formatted_thumbnail ||
        '/assets/images/placeholder.png';
    const effectiveDetails = shopProduct.effective_details || product.details;
    const formattedPrice = shopProduct.formatted_price;
    const displayName =
        shopProduct.effective_name || shopProduct.name || product.name;

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Head title={`${displayName} - ${shop.name}`} />

            {/* Top Navigation */}
            <header className="border-b bg-background/95 backdrop-blur">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={`/shops/${shop.slug}`}>
                            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to{' '}
                            {shop.name}
                        </Link>
                    </Button>

                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/">Marketplace Home</Link>
                        </Button>
                    </div>
                </div>
            </header>

            {/* Breadcrumb Trail */}
            <div className="border-b bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground sm:px-6">
                <div className="container mx-auto flex items-center gap-2">
                    <Link href="/" className="hover:text-foreground">
                        Home
                    </Link>
                    <span>/</span>
                    <Link
                        href={`/shops/${shop.slug}`}
                        className="hover:text-foreground"
                    >
                        {shop.name}
                    </Link>
                    <span>/</span>
                    <span className="max-w-xs truncate font-medium text-foreground">
                        {displayName}
                    </span>
                </div>
            </div>

            {/* Product Details Section */}
            <main className="container mx-auto flex-1 px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-2">
                    {/* Left: Product Image */}
                    <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border bg-muted/20 shadow-sm">
                        <img
                            src={effectiveThumbnail}
                            alt={displayName}
                            className="h-full w-full object-cover"
                        />
                    </div>

                    {/* Right: Product Details & Shop Specific Price */}
                    <div className="space-y-6">
                        <div>
                            <div className="mb-2 flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">
                                    In Stock
                                </Badge>
                                {shopProduct.thumbnail && (
                                    <Badge
                                        variant="outline"
                                        className="text-[10px] text-muted-foreground"
                                    >
                                        Shop Exclusive Photo
                                    </Badge>
                                )}
                                {shopProduct.name &&
                                    shopProduct.name !== product.name && (
                                        <Badge
                                            variant="outline"
                                            className="border-primary/30 text-[10px] text-primary"
                                        >
                                            Custom Shop Name
                                        </Badge>
                                    )}
                            </div>
                            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                                {displayName}
                            </h1>
                            {shopProduct.name &&
                                shopProduct.name !== product.name && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Catalog: {product.name}
                                    </p>
                                )}
                        </div>

                        {/* Shop-Specific Price Box */}
                        <div className="space-y-2 rounded-xl border bg-card p-5 shadow-xs">
                            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Selling Price on {shop.name}
                            </span>
                            <div className="text-3xl font-black text-primary">
                                {formattedPrice}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Includes local taxes & merchant pricing
                                guarantee.
                            </p>
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold tracking-wider text-foreground uppercase">
                                Product Details & Specifications
                            </h3>
                            <div className="border-t pt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                {effectiveDetails ||
                                    'No details provided for this product.'}
                            </div>
                        </div>

                        {/* Merchant Verification Card */}
                        <Card className="border-dashed bg-muted/30">
                            <CardHeader className="p-4 pb-2">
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
                                        <CardTitle className="text-sm font-bold">
                                            Sold & Dispatched by {shop.name}
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Official storefront on MiniMarket
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-2 p-4 pt-1 text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                                    <span>
                                        Verified merchant product listing
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
                                    <span>
                                        Protected under platform consumer
                                        guidelines
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Action Button */}
                        <div className="pt-2">
                            <Button
                                size="lg"
                                className="w-full text-base font-semibold"
                                asChild
                            >
                                <Link href={`/shops/${shop.slug}`}>
                                    <Store className="mr-2 h-5 w-5" /> Explore
                                    More from {shop.name}
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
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
