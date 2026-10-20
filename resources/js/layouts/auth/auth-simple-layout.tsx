import { Link, usePage } from '@inertiajs/react';
import { Globe } from 'lucide-react';
import BrandLogo, { Isotipo } from '@/components/th/brand-logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

type Showcase = { url: string; title: string } | null;

/**
 * Acceso TuHogar.: foto de una propiedad real a la izquierda y el formulario
 * centrado a la derecha. En móvil solo se muestra el formulario.
 */
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { showcase } = usePage<{ showcase?: Showcase }>().props;

    return (
        <div className="min-h-svh bg-surface lg:grid lg:h-svh lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-4 lg:bg-page lg:p-4">
            <div className="relative hidden overflow-hidden rounded-3xl bg-surface-2 lg:block">
                {showcase ? (
                    <img
                        src={showcase.url}
                        alt=""
                        className="absolute inset-0 size-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 grid place-items-center">
                        <Isotipo className="size-24 opacity-40" />
                    </div>
                )}
                {showcase && (
                    <div className="absolute bottom-5 left-5 flex max-w-[calc(100%-40px)] items-center gap-2 rounded-full bg-surface py-2 pr-3.5 pl-2.5 text-[13px] font-semibold shadow-[var(--th-shadow-md)]">
                        <Isotipo className="size-5" />
                        <span className="truncate">{showcase.title}</span>
                    </div>
                )}
            </div>

            <div className="flex min-h-svh flex-col px-6 pt-10 pb-8 lg:min-h-0 lg:bg-page lg:px-14 lg:pt-7 lg:pb-6">
                <Link href={home()} className="self-start">
                    <BrandLogo size="lg" />
                </Link>

                <div className="flex flex-1 items-center justify-center py-10">
                    <div className="flex w-full max-w-[380px] flex-col gap-[18px]">
                        <div>
                            <h1 className="m-0 font-display text-[28px] leading-tight font-bold tracking-[-0.01em] lg:text-[32px]">
                                {title}
                            </h1>
                            {description && (
                                <p className="mt-2 text-base text-muted-foreground">
                                    {description}
                                </p>
                            )}
                        </div>
                        {children}
                    </div>
                </div>

                <div className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
                    <span className="hidden flex-1 lg:block">
                        © {new Date().getFullYear()} TuHogar Inmobiliaria
                    </span>
                    <a
                        href={home().url}
                        className="mx-auto flex items-center gap-1.5 font-semibold text-primary hover:text-primary-hover lg:mx-0"
                    >
                        <Globe className="size-3.5" />
                        Ver portal público
                    </a>
                </div>
            </div>
        </div>
    );
}
