import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import PropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import BrandLogo from '@/components/th/brand-logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { about, contact, dashboard, home } from '@/routes';
import type { Auth } from '@/types';

type SharedProps = { auth: Auth; name: string };

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { auth, name } = usePage<SharedProps>().props;
    const [open, setOpen] = useState(false);

    const links = [
        { title: 'Inicio', href: home().url },
        {
            title: 'Venta',
            href: PropertyController.index.url({
                query: { operation: 'sale' },
            }),
        },
        {
            title: 'Alquiler',
            href: PropertyController.index.url({
                query: { operation: 'rent' },
            }),
        },
        { title: 'Nosotros', href: about().url },
        { title: 'Contacto', href: contact().url },
    ];

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
                    <Link href={home()} aria-label={name}>
                        <BrandLogo />
                    </Link>

                    <nav className="hidden items-center gap-6 text-sm md:flex">
                        {links.map((link) => (
                            <Link
                                key={link.title}
                                href={link.href}
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {link.title}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="hidden sm:inline-flex"
                        >
                            <Link href={auth.user ? dashboard() : '/login'}>
                                {auth.user ? 'Panel' : 'Acceso interno'}
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden"
                            aria-label="Abrir menú"
                            onClick={() => setOpen((value) => !value)}
                        >
                            {open ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </Button>
                    </div>
                </div>

                <nav
                    className={cn(
                        'border-t bg-background px-4 py-2 md:hidden',
                        open ? 'block' : 'hidden',
                    )}
                >
                    {links.map((link) => (
                        <Link
                            key={link.title}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="block py-2 text-sm"
                        >
                            {link.title}
                        </Link>
                    ))}
                    <Link
                        href={auth.user ? dashboard() : '/login'}
                        className="block py-2 text-sm text-muted-foreground"
                    >
                        {auth.user ? 'Panel' : 'Acceso interno'}
                    </Link>
                </nav>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t bg-muted/40">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm sm:grid-cols-3">
                    <div className="space-y-2">
                        <p className="font-semibold">{name}</p>
                        <p className="text-muted-foreground">
                            Compra, vende y alquila propiedades con un equipo
                            que te acompaña en todo el proceso.
                        </p>
                    </div>
                    <div className="space-y-2">
                        <p className="font-semibold">Explorar</p>
                        <ul className="space-y-1 text-muted-foreground">
                            {links.map((link) => (
                                <li key={link.title}>
                                    <Link
                                        href={link.href}
                                        className="hover:text-foreground"
                                    >
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="space-y-2">
                        <p className="font-semibold">Contacto</p>
                        <p className="text-muted-foreground">Lima, Perú</p>
                        <p className="text-muted-foreground">
                            contacto@tuhogar.pe
                        </p>
                    </div>
                </div>
                <div className="border-t py-4 text-center text-xs text-muted-foreground">
                    © {new Date().getFullYear()} {name} Todos los derechos
                    reservados.
                </div>
            </footer>
        </div>
    );
}
