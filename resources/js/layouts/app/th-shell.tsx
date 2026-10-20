import { Link, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import {
    BookUser,
    Building2,
    ChevronDown,
    ChevronRight,
    ChevronsUpDown,
    Ellipsis,
    ExternalLink,
    Globe,
    House,
    LayoutDashboard,
    MessageSquare,
    Moon,
    Plus,
    Sun,
    UserPlus,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import UserController from '@/actions/App/Http/Controllers/Dashboard/UserController';
import AvatarInitials from '@/components/th/avatar-initials';
import BrandLogo from '@/components/th/brand-logo';
import PageSkeleton from '@/components/th/page-skeleton';
import ThBadge from '@/components/th/th-badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useAppearance } from '@/hooks/use-appearance';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { dashboard, home } from '@/routes';
import type { Auth, BreadcrumbItem } from '@/types';

type NavEntry = {
    key: string;
    title: string;
    short: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon: LucideIcon;
    mobileIcon?: LucideIcon;
    count?: number;
    exact?: boolean;
};

type SharedProps = {
    auth: Auth;
    navCounts: { new_inquiries: number } | null;
};

function useNav(): { entries: NavEntry[]; isAdmin: boolean } {
    const { auth, navCounts } = usePage<SharedProps>().props;
    const isAdmin = auth.user.role === 'admin';

    const entries: NavEntry[] = [
        {
            key: 'dashboard',
            title: 'Dashboard',
            short: 'Inicio',
            href: dashboard(),
            icon: LayoutDashboard,
            mobileIcon: House,
            exact: true,
        },
        {
            key: 'properties',
            title: 'Propiedades',
            short: 'Propiedades',
            href: PropertyController.index(),
            icon: Building2,
        },
        {
            key: 'inquiries',
            title: 'Consultas',
            short: 'Consultas',
            href: InquiryController.index(),
            icon: MessageSquare,
            count: navCounts?.new_inquiries || undefined,
        },
        {
            key: 'contacts',
            title: 'Directorio',
            short: 'Directorio',
            href: ContactController.index(),
            icon: BookUser,
        },
        ...(isAdmin
            ? [
                  {
                      key: 'users',
                      title: 'Usuarios',
                      short: 'Usuarios',
                      href: UserController.index(),
                      icon: Users,
                  },
              ]
            : []),
    ];

    return { entries, isAdmin };
}

function useIsActive() {
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();

    return (entry: NavEntry) =>
        entry.exact
            ? isCurrentUrl(entry.href)
            : isCurrentOrParentUrl(entry.href);
}

function roleBadge(role: string) {
    return role === 'admin' ? (
        <ThBadge tone="admin" className="px-2 py-0.5 text-[11px]">
            Administrador
        </ThBadge>
    ) : (
        <ThBadge tone="outline" className="px-2 py-0.5 text-[11px]">
            Asistente
        </ThBadge>
    );
}

function Sidebar() {
    const { auth } = usePage<SharedProps>().props;
    const { entries } = useNav();
    const isActive = useIsActive();

    return (
        <aside className="hidden w-[248px] flex-none flex-col rounded-[20px] border border-border bg-surface px-3.5 pt-[22px] pb-3.5 shadow-[var(--th-shadow-sm)] lg:flex">
            <Link
                href={dashboard()}
                className="mb-7 flex h-10 items-center pl-2"
            >
                <BrandLogo />
            </Link>
            <div className="th-label px-3.5 pb-2">Menú</div>
            <nav className="flex flex-col gap-1">
                {entries.map((entry) => {
                    const active = isActive(entry);

                    return (
                        <Link
                            key={entry.key}
                            href={entry.href}
                            prefetch
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold transition-colors duration-150',
                                active
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-foreground hover:bg-surface-2',
                            )}
                        >
                            <entry.icon className="size-[18px] flex-none" />
                            <span className="flex-1">{entry.title}</span>
                            {entry.count !== undefined && (
                                <span
                                    className={cn(
                                        'inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-[7px] text-[11px] font-bold',
                                        active
                                            ? 'bg-primary-foreground text-primary'
                                            : 'bg-info-bg text-info',
                                    )}
                                >
                                    {entry.count}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto flex flex-col gap-1">
                <a
                    href={toUrl(home())}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2"
                >
                    <Globe className="size-[18px] flex-none" />
                    <span className="flex-1">Ver portal público</span>
                    <ExternalLink className="size-3.5 text-muted-foreground" />
                </a>
                <div className="mx-1.5 my-2 h-px bg-border" />
                <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-2xl px-2 pt-2 pb-1 text-left outline-none hover:bg-surface-2">
                        <AvatarInitials
                            name={auth.user.name}
                            className="size-[38px] text-[13px]"
                        />
                        <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                            <span className="truncate text-sm font-semibold">
                                {auth.user.name}
                            </span>
                            <span className="flex">
                                {roleBadge(auth.user.role)}
                            </span>
                        </span>
                        <ChevronsUpDown className="size-4 text-muted-foreground" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-60"
                        side="right"
                        align="end"
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </aside>
    );
}

function ThemeToggle() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <button
            type="button"
            onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Usar modo claro' : 'Usar modo oscuro'}
            title={isDark ? 'Modo claro' : 'Modo oscuro'}
            className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-surface-2"
        >
            {isDark ? (
                <Sun className="size-[18px]" />
            ) : (
                <Moon className="size-[18px]" />
            )}
        </button>
    );
}

function NewMenu({ compact = false }: { compact?: boolean }) {
    const { isAdmin } = useNav();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className={cn(
                    'inline-flex items-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary-hover',
                    compact
                        ? 'size-14 justify-center shadow-[var(--th-shadow-md)]'
                        : 'h-10 pr-3.5 pl-[18px] text-sm',
                )}
                aria-label="Crear nuevo"
            >
                <Plus className={compact ? 'size-6' : 'size-4'} />
                {!compact && (
                    <>
                        Nuevo
                        <span className="mx-0.5 h-[18px] w-px bg-current opacity-35" />
                        <ChevronDown className="size-4" />
                    </>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                    <Link href={PropertyController.create()}>
                        <Building2 /> Nueva propiedad
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href={ContactController.create()}>
                        <UserPlus /> Nuevo contacto
                    </Link>
                </DropdownMenuItem>
                {isAdmin && (
                    <DropdownMenuItem asChild>
                        <Link
                            href={UserController.index.url({
                                query: { nuevo: 1 },
                            })}
                        >
                            <Users /> Nuevo usuario
                        </Link>
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function Topbar({ breadcrumbs }: { breadcrumbs: BreadcrumbItem[] }) {
    return (
        <header className="hidden h-[68px] flex-none items-center gap-3.5 border-b border-border px-6 lg:flex">
            <nav
                aria-label="Ruta"
                className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium text-muted-foreground"
            >
                {breadcrumbs.map((crumb, index) => {
                    const last = index === breadcrumbs.length - 1;

                    return (
                        <span
                            key={`${crumb.title}-${index}`}
                            className="flex items-center gap-2 whitespace-nowrap"
                        >
                            {index > 0 && (
                                <ChevronRight className="size-3.5 text-stone-400" />
                            )}
                            {last || toUrl(crumb.href) === '#' ? (
                                <span
                                    className={cn(
                                        last && 'font-semibold text-foreground',
                                    )}
                                >
                                    {crumb.title}
                                </span>
                            ) : (
                                <Link
                                    href={crumb.href}
                                    className="hover:text-foreground"
                                >
                                    {crumb.title}
                                </Link>
                            )}
                        </span>
                    );
                })}
            </nav>
            <ThemeToggle />
            <NewMenu />
        </header>
    );
}

function MobileTopbar() {
    const { auth } = usePage<SharedProps>().props;

    return (
        <header className="sticky top-0 z-30 flex h-14 flex-none items-center gap-2 border-b border-border bg-surface px-4 lg:hidden">
            <Link href={dashboard()} className="mr-auto">
                <BrandLogo size="sm" />
            </Link>
            <ThemeToggle />
            <DropdownMenu>
                <DropdownMenuTrigger
                    className="rounded-full outline-none"
                    aria-label="Mi cuenta"
                >
                    <AvatarInitials name={auth.user.name} size="lg" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                    <UserMenuContent user={auth.user} />
                </DropdownMenuContent>
            </DropdownMenu>
        </header>
    );
}

function BottomNav() {
    const { entries } = useNav();
    const isActive = useIsActive();
    const primary = entries.filter((entry) => entry.key !== 'users');
    const extra = entries.filter((entry) => entry.key === 'users');
    const moreActive = extra.some(isActive);

    const item = (active: boolean) =>
        cn(
            'flex flex-col items-center gap-[3px] text-[11px] font-semibold',
            active ? 'text-primary' : 'text-muted-foreground',
        );
    const pill = (active: boolean) =>
        cn(
            'grid h-[30px] w-[52px] place-items-center rounded-full',
            active && 'bg-primary-soft',
        );

    return (
        <>
            <div className="th-fab fixed right-[18px] bottom-[98px] z-40 lg:hidden">
                <NewMenu compact />
            </div>
            <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[84px] grid-cols-5 border-t border-border bg-surface px-2 pt-2 pb-6 lg:hidden">
                {primary.map((entry) => {
                    const Icon = entry.mobileIcon ?? entry.icon;
                    const active = isActive(entry);

                    return (
                        <Link
                            key={entry.key}
                            href={entry.href}
                            className={item(active)}
                        >
                            <span className={cn(pill(active), 'relative')}>
                                <Icon className="size-5" />
                                {entry.count !== undefined && (
                                    <span className="absolute top-0 right-2.5 size-2 rounded-full bg-error" />
                                )}
                            </span>
                            {entry.short}
                        </Link>
                    );
                })}
                <DropdownMenu>
                    <DropdownMenuTrigger className={item(moreActive)}>
                        <span className={pill(moreActive)}>
                            <Ellipsis className="size-5" />
                        </span>
                        Más
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        side="top"
                        className="w-56"
                    >
                        {extra.map((entry) => (
                            <DropdownMenuItem key={entry.key} asChild>
                                <Link href={entry.href}>
                                    <entry.icon /> {entry.title}
                                </Link>
                            </DropdownMenuItem>
                        ))}
                        {extra.length > 0 && <DropdownMenuSeparator />}
                        <DropdownMenuItem asChild>
                            <a
                                href={toUrl(home())}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <Globe /> Ver portal público
                            </a>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </nav>
        </>
    );
}

/**
 * Shell del panel TuHogar.: sidebar flotante de 248px y área principal en
 * tarjeta con topbar en escritorio; barra inferior con FAB en móvil.
 */
export default function ThShell({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-page text-foreground lg:flex lg:h-screen lg:gap-4 lg:p-4">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col lg:overflow-hidden lg:rounded-[20px] lg:border lg:border-border lg:bg-surface lg:shadow-[var(--th-shadow-sm)]">
                <MobileTopbar />
                <Topbar breadcrumbs={breadcrumbs} />
                <div className="relative flex min-h-0 flex-1 flex-col">
                    <main
                        data-th-main
                        className="min-h-0 flex-1 bg-page px-4 pt-4 pb-32 sm:px-6 lg:overflow-y-auto lg:px-7 lg:py-6"
                    >
                        {children}
                    </main>
                    <PageSkeleton />
                </div>
            </div>
            <BottomNav />
        </div>
    );
}
