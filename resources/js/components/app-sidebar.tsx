import { Link } from '@inertiajs/react';
import { ArrowLeftRight, LayoutGrid } from 'lucide-react';
import AppLogo from '@/components/app-logo';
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
import type { NavItemWithChildren } from '@/types';

const mainNavItems: NavItemWithChildren[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Master Data',
        icon: LayoutGrid,
        children: [
            { title: 'Vendor', href: '/master/vendor' },
            { title: 'Role', href: '/master/role' },
            { title: 'User', href: '/master/user' },
            { title: 'Barang', href: '/master/barang' },
            { title: 'Satuan', href: '/master/satuan' },
            {
                title: 'Margin Penjualan',
                href: '/master/margin-penjualan',
            },
        ],
    },
    {
        // Grup baru: proses bisnis yang menghasilkan mutasi stok
        title: 'Transaksi',
        icon: ArrowLeftRight,
        children: [
            { title: 'Pengadaan', href: '/transaksi/pengadaan' },
            { title: 'Penerimaan', href: '/transaksi/penerimaan' },
            { title: 'Penjualan', href: '/transaksi/penjualan' },
            { title: 'Stok Barang', href: '/transaksi/stok' },
        ],
    },
];

export function AppSidebar() {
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
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
