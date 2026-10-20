import { cn } from '@/lib/utils';

/**
 * Isotipo TuHogar.: vano de puerta en arco (casonas de Lima) con la manija ocre.
 * Usa los tokens de color, así que se adapta al modo oscuro.
 */
export function Isotipo({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 48 48"
            aria-hidden="true"
            className={cn('size-8 flex-none', className)}
        >
            <rect width="48" height="48" rx="13" fill="var(--th-primary)" />
            <path
                d="M15 39V23a9 9 0 0 1 18 0v16z"
                fill="var(--th-on-primary)"
            />
            <circle cx="28.4" cy="31" r="2.6" fill="var(--th-accent)" />
        </svg>
    );
}

/** Logo completo: isotipo + wordmark «TuHogar.» con el punto en ocre. */
export default function BrandLogo({
    className,
    size = 'md',
}: {
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}) {
    const sizes = {
        sm: { mark: 'size-6', text: 'text-[19px]' },
        md: { mark: 'size-[30px]', text: 'text-[23px]' },
        lg: { mark: 'size-9', text: 'text-[28px]' },
    }[size];

    return (
        <span
            className={cn('inline-flex items-center gap-2.5', className)}
            aria-label="TuHogar."
        >
            <Isotipo className={sizes.mark} />
            <span
                className={cn(
                    'font-display leading-none font-extrabold tracking-[-0.035em] text-foreground',
                    sizes.text,
                )}
            >
                TuHogar<span className="text-ocre">.</span>
            </span>
        </span>
    );
}
