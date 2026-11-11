import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Info,
    Lock,
    Mail,
    Store,
    User as UserIcon,
    UserPlus,
    UserCheck,
} from 'lucide-react';
import { useState } from 'react';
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
import type { User } from '@/types';

type Props = {
    shopOwners: User[];
};

export default function AdminShopsCreate({ shopOwners }: Props) {
    const { currencySymbol } = useCurrency();
    const hasExistingOwners = shopOwners.length > 0;
    const [createNewOwner, setCreateNewOwner] =
        useState<boolean>(!hasExistingOwners);

    const { data, setData, post, processing, errors } = useForm<{
        name: string;
        create_new_owner: boolean;
        owner_id: string;
        owner_name: string;
        owner_email: string;
        owner_password: string;
        description: string;
        logo: File | null;
        currency_decimals: number;
        currency_symbol_position: 'left' | 'right';
        has_space_between_price_and_symbol: boolean;
        is_active: boolean;
    }>({
        name: '',
        create_new_owner: !hasExistingOwners,
        owner_id: shopOwners[0]?.id ? String(shopOwners[0].id) : '',
        owner_name: '',
        owner_email: '',
        owner_password: '',
        description: '',
        logo: null,
        currency_decimals: 2,
        currency_symbol_position: 'left',
        has_space_between_price_and_symbol: false,
        is_active: true,
    });

    const handleOwnerModeChange = (isNew: boolean) => {
        setCreateNewOwner(isNew);
        setData((prev) => ({
            ...prev,
            create_new_owner: isNew,
            owner_id: isNew
                ? ''
                : shopOwners[0]?.id
                  ? String(shopOwners[0].id)
                  : '',
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/shops');
    };

    return (
        <>
            <Head title="Create New Shop" />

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
                            <Link href="/admin/shops">
                                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="sr-only">Back to Shops</span>
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Create New Shop
                            </h1>
                            <p className="text-xs text-muted-foreground sm:text-sm">
                                Provision a storefront and assign it to a shop
                                owner (Strict 1:1 owner-to-shop ratio).
                            </p>
                        </div>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <Button
                            variant="outline"
                            asChild
                            className="flex-1 sm:flex-none"
                        >
                            <Link href="/admin/shops">Cancel</Link>
                        </Button>
                        <Button
                            type="submit"
                            form="create-shop-form"
                            disabled={processing}
                            className="flex-1 sm:flex-none"
                        >
                            {processing ? 'Creating...' : 'Create Shop'}
                        </Button>
                    </div>
                </div>

                {/* Form Layout */}
                <form
                    id="create-shop-form"
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
                >
                    {/* Left Side: Profile & Ownership */}
                    <div className="space-y-4 sm:space-y-6 lg:col-span-2 xl:col-span-3">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                    <Store className="h-4 w-4 text-primary" />
                                    Shop Profile
                                </CardTitle>
                                <CardDescription>
                                    Basic store branding and identity.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="name"
                                        className="text-sm font-medium"
                                    >
                                        Shop Name{' '}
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
                                        placeholder="e.g. Apex Electronics & Gadgets"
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
                                        htmlFor="description"
                                        className="text-sm font-medium"
                                    >
                                        Shop Description & Tagline
                                    </Label>
                                    <textarea
                                        id="description"
                                        rows={3}
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Describe what this shop sells, shipping areas, and contact information..."
                                        className="mt-1.5 flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    />
                                    {errors.description && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Assigned Shop Owner Section */}
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                    <UserCheck className="h-4 w-4 text-primary" />
                                    Assigned Shop Owner
                                </CardTitle>
                                <CardDescription>
                                    Every shop must have exactly one merchant
                                    owner. One merchant can only own one shop.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                {/* Mode Selector */}
                                <div className="flex w-fit flex-wrap items-center gap-2 rounded-lg bg-muted/60 p-1">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleOwnerModeChange(false)
                                        }
                                        disabled={!hasExistingOwners}
                                        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                                            !createNewOwner
                                                ? 'bg-background font-semibold text-foreground shadow-xs'
                                                : hasExistingOwners
                                                  ? 'text-muted-foreground hover:text-foreground'
                                                  : 'cursor-not-allowed text-muted-foreground/50'
                                        }`}
                                    >
                                        <UserIcon className="h-3.5 w-3.5" />
                                        Select Existing Merchant (
                                        {shopOwners.length} available)
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleOwnerModeChange(true)
                                        }
                                        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                                            createNewOwner
                                                ? 'bg-background font-semibold text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        <UserPlus className="h-3.5 w-3.5" />
                                        Create New Merchant
                                    </button>
                                </div>

                                {/* Information Banner when no unassigned merchants exist */}
                                {!hasExistingOwners && (
                                    <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-foreground">
                                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                        <div>
                                            <p className="font-semibold text-primary">
                                                1 Owner = 1 Shop Rule
                                            </p>
                                            <p className="mt-0.5 text-muted-foreground">
                                                All existing shop owners already
                                                have an assigned shop (or none
                                                are registered yet). Enter the
                                                details below to create a brand
                                                new merchant account along with
                                                this shop.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Option A: Select Existing Owner */}
                                {!createNewOwner && (
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="owner_id"
                                            className="text-sm font-medium"
                                        >
                                            Select Unassigned Merchant{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <select
                                            id="owner_id"
                                            value={data.owner_id}
                                            onChange={(e) =>
                                                setData(
                                                    'owner_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                        >
                                            <option value="" disabled>
                                                Select an available merchant...
                                            </option>
                                            {shopOwners.map((owner) => (
                                                <option
                                                    key={owner.id}
                                                    value={owner.id}
                                                >
                                                    {owner.name} ({owner.email})
                                                </option>
                                            ))}
                                        </select>
                                        {errors.owner_id && (
                                            <p className="mt-1 text-xs text-destructive">
                                                {errors.owner_id}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Option B: Create New Owner Inline */}
                                {createNewOwner && (
                                    <div className="space-y-4 rounded-lg border border-dashed bg-muted/20 p-4">
                                        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            <UserPlus className="h-3.5 w-3.5 text-primary" />
                                            New Merchant Credentials
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <Label
                                                    htmlFor="owner_name"
                                                    className="text-sm font-medium"
                                                >
                                                    Merchant Name{' '}
                                                    <span className="text-destructive">
                                                        *
                                                    </span>
                                                </Label>
                                                <div className="relative mt-1.5">
                                                    <UserIcon className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                                                    <Input
                                                        id="owner_name"
                                                        type="text"
                                                        value={data.owner_name}
                                                        onChange={(e) =>
                                                            setData(
                                                                'owner_name',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="e.g. John Doe"
                                                        className="pl-9"
                                                    />
                                                </div>
                                                {errors.owner_name && (
                                                    <p className="mt-1 text-xs text-destructive">
                                                        {errors.owner_name}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <Label
                                                    htmlFor="owner_email"
                                                    className="text-sm font-medium"
                                                >
                                                    Merchant Email{' '}
                                                    <span className="text-destructive">
                                                        *
                                                    </span>
                                                </Label>
                                                <div className="relative mt-1.5">
                                                    <Mail className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                                                    <Input
                                                        id="owner_email"
                                                        type="email"
                                                        value={data.owner_email}
                                                        onChange={(e) =>
                                                            setData(
                                                                'owner_email',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="merchant@example.com"
                                                        className="pl-9"
                                                    />
                                                </div>
                                                {errors.owner_email && (
                                                    <p className="mt-1 text-xs text-destructive">
                                                        {errors.owner_email}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <Label
                                                htmlFor="owner_password"
                                                className="text-sm font-medium"
                                            >
                                                Temporary Password{' '}
                                                <span className="text-destructive">
                                                    *
                                                </span>
                                            </Label>
                                            <div className="relative mt-1.5">
                                                <Lock className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="owner_password"
                                                    type="password"
                                                    value={data.owner_password}
                                                    onChange={(e) =>
                                                        setData(
                                                            'owner_password',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="At least 8 characters"
                                                    className="pl-9"
                                                />
                                            </div>
                                            {errors.owner_password && (
                                                <p className="mt-1 text-xs text-destructive">
                                                    {errors.owner_password}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Storefront Logo */}
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Storefront Branding
                                </CardTitle>
                                <CardDescription>
                                    Upload a store logo or banner avatar.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-4 sm:px-6">
                                <ImageUpload
                                    value={data.logo}
                                    onChange={(file) => setData('logo', file)}
                                    error={errors.logo}
                                    helperText="PNG, JPG, SVG or WEBP up to 2MB."
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Side: Currency & Status */}
                    <div className="space-y-4 sm:space-y-6">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Currency Display
                                </CardTitle>
                                <CardDescription>
                                    Formatting options for prices.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="currency_decimals"
                                        className="text-sm font-medium"
                                    >
                                        Decimal Places
                                    </Label>
                                    <Input
                                        id="currency_decimals"
                                        type="number"
                                        min="0"
                                        max="4"
                                        value={data.currency_decimals}
                                        onChange={(e) =>
                                            setData(
                                                'currency_decimals',
                                                parseInt(e.target.value) || 0,
                                            )
                                        }
                                        className="mt-1.5 font-mono"
                                    />
                                </div>

                                <div>
                                    <Label
                                        htmlFor="currency_symbol_position"
                                        className="text-sm font-medium"
                                    >
                                        Symbol Placement
                                    </Label>
                                    <select
                                        id="currency_symbol_position"
                                        value={data.currency_symbol_position}
                                        onChange={(e) =>
                                            setData(
                                                'currency_symbol_position',
                                                e.target.value as
                                                    | 'left'
                                                    | 'right',
                                            )
                                        }
                                        className="mt-1.5 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <option value="left">
                                            Left ({currencySymbol}99.00)
                                        </option>
                                        <option value="right">
                                            Right (99.00{currencySymbol})
                                        </option>
                                    </select>
                                </div>

                                <div className="flex items-center gap-2 pt-1">
                                    <Checkbox
                                        id="has_space_between_price_and_symbol"
                                        checked={
                                            data.has_space_between_price_and_symbol
                                        }
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'has_space_between_price_and_symbol',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <Label
                                        htmlFor="has_space_between_price_and_symbol"
                                        className="cursor-pointer text-xs text-muted-foreground"
                                    >
                                        Add space between symbol and price (
                                        {currencySymbol} 99)
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Shop Status
                                </CardTitle>
                                <CardDescription>
                                    Control live storefront access.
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
                                            Active Storefront
                                        </Label>
                                        <p className="text-xs leading-snug text-muted-foreground">
                                            Customers can browse this shop and
                                            its products publicly.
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
                                <Link href="/admin/shops">Cancel</Link>
                            </Button>
                            <Button
                                type="submit"
                                form="create-shop-form"
                                disabled={processing}
                                className="flex-1"
                            >
                                {processing ? 'Creating...' : 'Create Shop'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

AdminShopsCreate.layout = {
    breadcrumbs: [
        { title: 'Admin', href: '/admin/shops' },
        { title: 'Shops', href: '/admin/shops' },
        { title: 'Create Shop', href: '/admin/shops/create' },
    ],
};
