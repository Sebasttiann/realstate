import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const base =
    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150';

function chipClass(active: boolean) {
    return cn(
        base,
        active
            ? 'border-transparent bg-primary-soft text-primary'
            : 'border-border bg-surface text-foreground hover:bg-surface-2',
    );
}

function Count({ active, count }: { active: boolean; count?: number }) {
    if (count === undefined) {
        return null;
    }

    return (
        <span
            className={cn(
                'text-xs font-medium',
                active ? 'text-primary' : 'text-muted-foreground',
            )}
        >
            {count}
        </span>
    );
}

/** Chip de filtro/tab que navega con Inertia. */
export function ChipLink({
    href,
    active,
    count,
    children,
}: {
    href: string;
    active: boolean;
    count?: number;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            preserveScroll
            aria-current={active ? 'page' : undefined}
            className={chipClass(active)}
        >
            {children}
            <Count active={active} count={count} />
        </Link>
    );
}

/** Chip seleccionable dentro de un formulario. */
export function ChipButton({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={chipClass(active)}
        >
            {children}
        </button>
    );
}

type SegmentedOption = {
    value: string;
    label: ReactNode;
    href?: string;
};

/** Segmented control en píldora; el activo usa terracota suave. */
export function Segmented({
    options,
    value,
    onChange,
    size = 'md',
    className,
}: {
    options: SegmentedOption[];
    value: string;
    onChange?: (value: string) => void;
    size?: 'sm' | 'md';
    className?: string;
}) {
    const item = (active: boolean) =>
        cn(
            'inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors duration-150',
            size === 'sm'
                ? 'h-[30px] px-3 text-[13px]'
                : 'px-[18px] py-2 text-sm',
            active
                ? 'bg-primary-soft text-primary'
                : 'text-muted-foreground hover:text-foreground',
        );

    return (
        <div
            role="radiogroup"
            className={cn(
                'inline-flex w-fit gap-0.5 rounded-full border border-border bg-surface p-[3px]',
                className,
            )}
        >
            {options.map((option) =>
                option.href ? (
                    <Link
                        key={option.value}
                        href={option.href}
                        preserveScroll
                        role="radio"
                        aria-checked={option.value === value}
                        className={item(option.value === value)}
                    >
                        {option.label}
                    </Link>
                ) : (
                    <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={option.value === value}
                        onClick={() => onChange?.(option.value)}
                        className={item(option.value === value)}
                    >
                        {option.label}
                    </button>
                ),
            )}
        </div>
    );
}
