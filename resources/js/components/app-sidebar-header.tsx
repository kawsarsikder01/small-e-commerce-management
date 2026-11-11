import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const page = usePage();
    const user = (
        page.props.auth as { user?: { name?: string }; impersonating?: boolean }
    )?.user;
    const isImpersonating = Boolean(
        (page.props.auth as { impersonating?: boolean })?.impersonating,
    );

    return (
        <header className="flex flex-col border-b border-sidebar-border/50 transition-[width,height] ease-linear">
            {isImpersonating && (
                <div className="flex items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/15 px-3 py-2 text-xs font-medium text-amber-900 sm:px-6 dark:text-amber-200">
                    <div className="flex items-center gap-2 truncate">
                        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <span className="truncate">
                            Viewing as Merchant: <strong>{user?.name}</strong>
                        </span>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="h-7 shrink-0 bg-background/80 text-xs hover:bg-background"
                    >
                        <Link
                            href="/leave-impersonation"
                            method="post"
                            as="button"
                        >
                            <ArrowLeft className="mr-1 h-3 w-3" /> Return to
                            Admin
                        </Link>
                    </Button>
                </div>
            )}

            <div className="flex h-14 shrink-0 items-center gap-2 px-3 group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:h-16 sm:px-4 md:px-6">
                <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                    <SidebarTrigger className="-ml-1 shrink-0" />
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>
        </header>
    );
}
