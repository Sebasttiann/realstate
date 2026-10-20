import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export default function EmptyState({
    icon,
    title,
    description,
    action,
    className,
}: {
    icon: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn(
                'th-card flex flex-1 flex-col items-center justify-center gap-3 px-6 py-14 text-center',
                className,
            )}
        >
            <div className="mb-1.5 grid size-[72px] place-items-center rounded-full bg-surface-2 text-muted-foreground [&_svg]:size-[30px]">
                {icon}
            </div>
            <h2 className="m-0 text-xl font-bold">{title}</h2>
            {description && (
                <p className="m-0 max-w-[420px] text-[15px] leading-normal text-pretty text-muted-foreground">
                    {description}
                </p>
            )}
            {action && <div className="mt-2.5">{action}</div>}
        </section>
    );
}
