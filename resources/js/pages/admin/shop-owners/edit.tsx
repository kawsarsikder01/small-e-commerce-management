import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, KeyRound, Mail, ShieldCheck, User } from 'lucide-react';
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
import type { User as UserType } from '@/types';

type Props = {
    shopOwner: UserType;
};

export default function AdminShopOwnersEdit({ shopOwner }: Props) {
    const { data, setData, put, processing, errors } = useForm<{
        name: string;
        email: string;
        password: string;
        is_active: boolean;
    }>({
        name: shopOwner.name || '',
        email: shopOwner.email || '',
        password: '',
        is_active: Boolean(shopOwner.is_active),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/shop-owners/${shopOwner.id}`);
    };

    return (
        <>
            <Head title={`Edit Shop Owner - ${shopOwner.name}`} />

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
                            <Link href="/admin/shop-owners">
                                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="sr-only">
                                    Back to Shop Owners
                                </span>
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Edit Shop Owner
                            </h1>
                            <p className="text-xs text-muted-foreground sm:text-sm">
                                Update merchant profile &ldquo;{shopOwner.name}
                                &rdquo;.
                            </p>
                        </div>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <Button
                            variant="outline"
                            asChild
                            className="flex-1 sm:flex-none"
                        >
                            <Link href="/admin/shop-owners">Cancel</Link>
                        </Button>
                        <Button
                            type="submit"
                            form="edit-owner-form"
                            disabled={processing}
                            className="flex-1 sm:flex-none"
                        >
                            {processing ? 'Saving...' : 'Update Account'}
                        </Button>
                    </div>
                </div>

                {/* Form Layout */}
                <form
                    id="edit-owner-form"
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
                >
                    {/* Left Side: Credentials */}
                    <div className="space-y-4 sm:space-y-6 lg:col-span-2 xl:col-span-3">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Merchant Details
                                </CardTitle>
                                <CardDescription>
                                    Update personal information or reset the
                                    login password.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-4 sm:px-6">
                                <div>
                                    <Label
                                        htmlFor="name"
                                        className="text-sm font-medium"
                                    >
                                        Full Name{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative mt-1.5">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
                                            <User className="h-4 w-4" />
                                        </div>
                                        <Input
                                            id="name"
                                            type="text"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="e.g. John Doe"
                                            className="pl-9"
                                        />
                                    </div>
                                    {errors.name && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="email"
                                        className="text-sm font-medium"
                                    >
                                        Email Address{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative mt-1.5">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
                                            <Mail className="h-4 w-4" />
                                        </div>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            placeholder="merchant@example.com"
                                            className="pl-9"
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="password"
                                        className="text-sm font-medium"
                                    >
                                        Reset Password
                                    </Label>
                                    <div className="relative mt-1.5">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
                                            <KeyRound className="h-4 w-4" />
                                        </div>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    'password',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Leave blank to keep current password"
                                            className="pl-9"
                                        />
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1.5 text-xs text-destructive">
                                            {errors.password}
                                        </p>
                                    )}
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Only fill this field if you wish to set
                                        a new password.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Side: Account Status & Role */}
                    <div className="space-y-4 sm:space-y-6">
                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Account Status
                                </CardTitle>
                                <CardDescription>
                                    Login authorization.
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
                                            Active Account
                                        </Label>
                                        <p className="text-xs leading-snug text-muted-foreground">
                                            Allow this merchant to access and
                                            manage their shop.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-4 sm:py-6">
                            <CardHeader className="px-4 pb-2 sm:px-6 sm:pb-3">
                                <CardTitle className="text-base font-semibold">
                                    Assigned Role
                                </CardTitle>
                                <CardDescription>
                                    Permissions and access level.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2 px-4 sm:px-6">
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="h-4 w-4 text-primary" />
                                    <span className="text-sm font-medium">
                                        Shop Owner
                                    </span>
                                </div>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Has merchant permissions to customize shop
                                    listings and add new products.
                                </p>
                            </CardContent>
                        </Card>

                        {/* Bottom Mobile Action Buttons */}
                        <div className="flex items-center gap-2 pt-2 sm:hidden">
                            <Button
                                variant="outline"
                                asChild
                                className="flex-1"
                            >
                                <Link href="/admin/shop-owners">Cancel</Link>
                            </Button>
                            <Button
                                type="submit"
                                form="edit-owner-form"
                                disabled={processing}
                                className="flex-1"
                            >
                                {processing ? 'Saving...' : 'Update Account'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

AdminShopOwnersEdit.layout = ({ shopOwner }: Props) => ({
    breadcrumbs: [
        { title: 'Admin', href: '/admin/shops' },
        { title: 'Shop Owners', href: '/admin/shop-owners' },
        {
            title: `Edit: ${shopOwner.name}`,
            href: `/admin/shop-owners/${shopOwner.id}/edit`,
        },
    ],
});
