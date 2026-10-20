import { useCountUp } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** Indicador con cifra grande (animada al cargar) y punto ocre decorativo. */
export default function KpiCard({
    label,
    value,
    className,
}: {
    label: string;
    value: number;
    className?: string;
}) {
    const shown = useCountUp(value);

    return (
        <div
            className={cn(
                'th-lift relative flex min-w-0 flex-col gap-2 rounded-[20px] border border-border bg-surface px-4 pt-4 pb-3.5 shadow-[var(--th-shadow-sm)]',
                className,
            )}
        >
            <span className="absolute top-4 right-4 size-2 rounded-full bg-ocre" />
            <div className="line-clamp-2 min-h-8 pr-3.5 text-[13px] leading-tight font-medium text-muted-foreground lg:min-h-0">
                {label}
            </div>
            <div
                className="font-display text-[28px] leading-none font-bold tabular-nums"
                data-test={`kpi-${label}`}
                aria-label={`${label}: ${value}`}
            >
                {shown.toLocaleString('en-US')}
            </div>
        </div>
    );
}
