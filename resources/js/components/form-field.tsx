import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Campo con etiqueta en MAYÚSCULAS, ayuda y error inline. */
export default function FormField({
    label,
    htmlFor,
    error,
    hint,
    className,
    children,
}: {
    label: string;
    htmlFor: string;
    error?: string;
    hint?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
            <label htmlFor={htmlFor} className="th-label">
                {label}
            </label>
            {children}
            {error ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-error">
                    <CircleAlert className="size-3.5 flex-none" />
                    {error}
                </span>
            ) : (
                hint && (
                    <span className="text-xs font-medium text-muted-foreground">
                        {hint}
                    </span>
                )
            )}
        </div>
    );
}
