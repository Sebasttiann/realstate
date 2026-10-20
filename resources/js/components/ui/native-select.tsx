import * as React from 'react';

import { cn } from '@/lib/utils';

function NativeSelect({
    className,
    ...props
}: React.ComponentProps<'select'>) {
    return (
        <select
            data-slot="native-select"
            className={cn(
                'flex h-11 w-full cursor-pointer appearance-none rounded-[12px] border border-border bg-surface bg-[length:16px] bg-[right_14px_center] bg-no-repeat pr-10 pl-4 text-base text-foreground transition-[border-color,box-shadow] duration-150 outline-none',
                "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238C7D71' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
                'focus-visible:border-primary focus-visible:shadow-[var(--th-focus-ring)]',
                'aria-invalid:border-error',
                'disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}

export { NativeSelect };
