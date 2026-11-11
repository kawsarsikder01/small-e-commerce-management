import { router } from '@inertiajs/react';
import { ArrowRight, KeyRound, ShieldAlert, Store, User } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    userId: number;
    userName: string;
    userEmail: string;
    shopName?: string;
    className?: string;
    variant?: 'compact' | 'full';
};

export function LoginAsOwnerDialog({
    userId,
    userName,
    userEmail,
    shopName,
    className,
    variant = 'full',
}: Props) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleConfirm = () => {
        setLoading(true);
        router.post(
            `/admin/impersonate/${userId}`,
            {},
            {
                onFinish: () => {
                    setLoading(false);
                    setOpen(false);
                },
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className={`h-8 gap-1.5 border-primary/25 bg-primary/5 font-semibold text-primary shadow-2xs transition-all hover:border-primary/40 hover:bg-primary/15 ${className || ''}`}
                    title={`Log in as ${userName}`}
                >
                    <KeyRound className="h-3.5 w-3.5 shrink-0" />
                    {variant === 'full' ? (
                        <>
                            <span className="hidden sm:inline">
                                Login as Owner
                            </span>
                            <span className="sm:hidden">Login</span>
                        </>
                    ) : (
                        <span>Login as Owner</span>
                    )}
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader className="gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <KeyRound className="h-5 w-5" />
                    </div>
                    <DialogTitle className="text-lg font-bold">
                        Switch to Merchant Account
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground sm:text-sm">
                        You are about to log in as this shop owner. You will
                        temporarily access their dashboard with their
                        permissions.
                    </DialogDescription>
                </DialogHeader>

                {/* Target Account Summary Box */}
                <div className="space-y-2 rounded-lg border bg-muted/40 p-3.5 text-xs sm:text-sm">
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                            <User className="h-4 w-4 text-primary" /> Merchant
                        </span>
                        <div className="text-right">
                            <span className="font-semibold text-foreground">
                                {userName}
                            </span>
                            <div className="text-[11px] text-muted-foreground">
                                {userEmail}
                            </div>
                        </div>
                    </div>

                    {shopName && (
                        <div className="flex items-center justify-between pt-1">
                            <span className="flex items-center gap-1.5 text-muted-foreground">
                                <Store className="h-4 w-4 text-primary" />{' '}
                                Assigned Shop
                            </span>
                            <span className="font-semibold text-primary">
                                {shopName}
                            </span>
                        </div>
                    )}
                </div>

                {/* Notice note */}
                <div className="flex items-start gap-2 rounded-md border border-amber-500/20 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <p className="leading-snug">
                        An amber banner will stay visible at the top of the
                        screen allowing you to return to your Administrator
                        account with one click.
                    </p>
                </div>

                <DialogFooter className="gap-2 pt-3 sm:gap-3">
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button
                        type="button"
                        onClick={handleConfirm}
                        disabled={loading}
                        className="gap-1.5"
                    >
                        {loading ? (
                            <Spinner />
                        ) : (
                            <ArrowRight className="h-4 w-4" />
                        )}
                        {loading ? 'Switching...' : 'Confirm & Switch'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
