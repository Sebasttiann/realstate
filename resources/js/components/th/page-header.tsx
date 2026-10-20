import type { ReactNode } from 'react';
import ThBadge from '@/components/th/th-badge';
import { cn } from '@/lib/utils';

/** Encabezado de pantalla: título Jakarta 26px, contador y subtítulo. */
export default function PageHeader({
    title,
    count,
    subtitle,
    badges,
    actions,
    className,
}: {
    title: ReactNode;
    count?: string;
    subtitle?: ReactNode;
    badges?: ReactNode;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4',
                className,
            )}
        >
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="m-0 font-display text-2xl leading-tight font-bold tracking-[-0.01em] sm:text-[26px]">
                        {title}
                    </h1>
                    {count && (
                        <ThBadge tone="neutral" dot={false}>
                            {count}
                        </ThBadge>
                    )}
                    {badges}
                </div>
                {subtitle && (
                    <div className="mt-1 text-sm text-muted-foreground">
                        {subtitle}
                    </div>
                )}
            </div>
            {actions && (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </div>
    );
}
