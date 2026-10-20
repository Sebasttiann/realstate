import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone =
    | 'success'
    | 'warning'
    | 'info'
    | 'error'
    | 'soft'
    | 'neutral'
    | 'outline'
    | 'admin';

const TONES: Record<BadgeTone, string> = {
    success: 'bg-success-bg text-success',
    warning: 'bg-warning-bg text-warning',
    info: 'bg-info-bg text-info',
    error: 'bg-error-bg text-error',
    soft: 'bg-primary-soft text-primary',
    neutral: 'bg-surface-2 text-[var(--th-neutral-badge-fg)]',
    outline:
        'bg-transparent text-muted-foreground shadow-[inset_0_0_0_1px_var(--th-border)]',
    admin: 'bg-foreground text-surface',
};

/**
 * Badge TuHogar.: píldora con punto de 6px en currentColor.
 * Outline y Administrador no llevan punto.
 */
export default function ThBadge({
    tone = 'neutral',
    dot,
    className,
    children,
}: {
    tone?: BadgeTone;
    dot?: boolean;
    className?: string;
    children: ReactNode;
}) {
    const showDot = dot ?? !(tone === 'outline' || tone === 'admin');

    return (
        <span
            className={cn(
                'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-[3px] text-xs font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-[220ms] ease-th',
                TONES[tone],
                className,
            )}
        >
            {showDot && (
                <span className="size-1.5 flex-none rounded-full bg-current" />
            )}
            {children}
        </span>
    );
}
