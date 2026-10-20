import { Link, usePage } from '@inertiajs/react';
import {
    BookUser,
    Globe,
    Home,
    LayoutGrid,
    MessageSquare,
    Users,
} from 'lucide-react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import UserController from '@/actions/App/Http/Controllers/Dashboard/UserController';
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
import { dashboard, home } from '@/routes';
import type { Auth, NavItem } from '@/types';

const footerNavItems: NavItem[] = [
    {
        title: 'Ver portal público',
        href: home(),
        icon: Globe,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;

    const mainNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        { title: 'Propiedades', href: PropertyController.index(), icon: Home },
        {
            title: 'Consultas',
            href: InquiryController.index(),
            icon: MessageSquare,
        },
        {
            title: 'Directorio',
            href: ContactController.index(),
            icon: BookUser,
        },
        ...(auth.user.role === 'admin'
            ? [{ title: 'Usuarios', href: UserController.index(), icon: Users }]
            : []),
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
