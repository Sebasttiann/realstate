import { useFlashToast } from '@/hooks/use-flash-toast';
import { useAppearance } from '@/hooks/use-appearance';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
    const { appearance } = useAppearance();

    useFlashToast();

    return (
        <Sonner
            theme={appearance}
            className="toaster group"
            position="bottom-right"
            style={
                {
                    '--normal-bg': 'var(--popover)',
                    '--normal-text': 'var(--popover-foreground)',
                    '--normal-border': 'var(--border)',
                    '--border-radius': '16px',
                    '--width': '360px',
                } as React.CSSProperties
            }
            toastOptions={{
                classNames: {
                    toast: 'group/toast font-sans !shadow-[var(--th-shadow-md)]',
                    title: 'text-sm font-semibold',
                    icon: 'group-data-[type=success]/toast:text-success group-data-[type=error]/toast:text-error',
                },
            }}
            {...props}
        />
    );
}

export { Toaster };
