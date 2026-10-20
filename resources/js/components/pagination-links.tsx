import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/models';

/**
 * Pie de tabla TuHogar.: «Mostrando 1–8 de 28» y páginas en píldora.
 * Se muestra aunque haya una sola página para dar el total.
 */
export default function PaginationLinks<T>({
    paginator,
    className,
}: {
    paginator: Paginated<T>;
    className?: string;
}) {
    if (paginator.total === 0) {
        return null;
    }

    const pages = paginator.links.slice(1, -1);
    const previous = paginator.links[0];
    const next = paginator.links[paginator.links.length - 1];

    const arrow =
        'grid size-8 place-items-center rounded-full border border-border text-foreground';

    return (
        <nav
            aria-label="Paginación"
            className={cn(
                'flex items-center gap-2 border-t border-border px-5 py-3 text-[13px] text-muted-foreground',
                className,
            )}
        >
            <span className="flex-1">
                Mostrando{' '}
                <span className="font-semibold text-foreground">
                    {paginator.from}–{paginator.to}
                </span>{' '}
                de {paginator.total}
            </span>

            {paginator.last_page > 1 && (
                <>
                    {previous.url ? (
                        <Link
                            href={previous.url}
                            preserveScroll
                            aria-label="Página anterior"
                            className={cn(arrow, 'hover:bg-surface-2')}
                        >
                            <ChevronLeft className="size-3.5" />
                        </Link>
                    ) : (
                        <span className={cn(arrow, 'opacity-50')}>
                            <ChevronLeft className="size-3.5" />
                        </span>
                    )}

                    <span className="hidden items-center gap-1 sm:flex">
                        {pages.map((page, index) =>
                            page.url === null ? (
                                <span key={`gap-${index}`} className="px-1">
                                    …
                                </span>
                            ) : (
                                <Link
                                    key={page.label}
                                    href={page.url}
                                    preserveScroll
                                    aria-current={
                                        page.active ? 'page' : undefined
                                    }
                                    className={cn(
                                        'grid size-8 place-items-center rounded-full font-semibold',
                                        page.active
                                            ? 'bg-primary-soft text-primary'
                                            : 'text-foreground hover:bg-surface-2',
                                    )}
                                >
                                    {page.label}
                                </Link>
                            ),
                        )}
                    </span>

                    {next.url ? (
                        <Link
                            href={next.url}
                            preserveScroll
                            aria-label="Página siguiente"
                            className={cn(arrow, 'hover:bg-surface-2')}
                        >
                            <ChevronRight className="size-3.5" />
                        </Link>
                    ) : (
                        <span className={cn(arrow, 'opacity-50')}>
                            <ChevronRight className="size-3.5" />
                        </span>
                    )}
                </>
            )}
        </nav>
    );
}
