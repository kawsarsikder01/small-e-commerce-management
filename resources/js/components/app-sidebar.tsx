import { Link, usePage } from '@inertiajs/react';
import {
    Globe,
    Layers,
    LayoutGrid,
    Package,
    PackageCheck,
    PlusCircle,
    Store,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const user = (page.props.auth as { user?: { role?: string } })?.user;
    const role = user?.role;

    let mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
    ];

    if (role === 'admin') {
        mainNavItems = [
            {
                title: 'Dashboard',
                href: dashboard(),
                icon: LayoutGrid,
            },
            {
                title: 'Shops',
                href: '/admin/shops',
                icon: Store,
            },
            {
                title: 'Catalog Products',
                href: '/admin/products',
                icon: Package,
            },
            {
                title: 'Shop Owners',
                href: '/admin/shop-owners',
                icon: Users,
            },
            {
                title: 'Public Site',
                href: '/',
                icon: Globe,
            },
        ];
    } else if (role === 'shop_owner') {
        mainNavItems = [
            {
                title: 'Dashboard',
                href: dashboard(),
                icon: LayoutGrid,
            },
            {
                title: 'My Shop Products',
                href: '/shop/products',
                icon: PackageCheck,
            },
            {
                title: 'Shared Catalog',
                href: '/shop/catalog',
                icon: Layers,
            },
            {
                title: 'Add New Product',
                href: '/shop/products/create',
                icon: PlusCircle,
            },
            {
                title: 'Public Site',
                href: '/',
                icon: Globe,
            },
        ];
    }

    const footerNavItems: NavItem[] = [
        {
            title: 'Public Storefront',
            href: '/',
            icon: Globe,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
