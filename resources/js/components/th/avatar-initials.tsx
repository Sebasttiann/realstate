import { initials } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';

const SIZES = {
    xs: 'size-6 text-[9px]',
    sm: 'size-[26px] text-[10px]',
    md: 'size-9 text-xs',
    lg: 'size-11 text-sm',
    xl: 'size-16 text-[22px]',
};

export default function AvatarInitials({
    name,
    size = 'md',
    className,
}: {
    name: string | null | undefined;
    size?: keyof typeof SIZES;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'grid flex-none place-items-center rounded-full bg-surface-2 font-display font-bold text-foreground',
                SIZES[size],
                className,
            )}
        >
            {initials(name)}
        </span>
    );
}
