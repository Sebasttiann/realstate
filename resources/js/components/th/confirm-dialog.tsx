import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';

/** Modal de confirmación para acciones como desactivar o eliminar. */
export default function ConfirmDialog({
    open,
    onOpenChange,
    icon,
    title,
    description,
    note,
    confirmLabel,
    confirmIcon,
    onConfirm,
    processing = false,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    icon: ReactNode;
    title: string;
    description: string;
    note?: ReactNode;
    confirmLabel: string;
    confirmIcon?: ReactNode;
    onConfirm: () => void;
    processing?: boolean;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-3.5 sm:max-w-[440px]">
                <span className="grid size-12 place-items-center rounded-full bg-error-bg text-error [&_svg]:size-[22px]">
                    {icon}
                </span>
                <DialogTitle className="mt-1 font-display text-xl leading-snug font-bold">
                    {title}
                </DialogTitle>
                <DialogDescription className="text-[15px] leading-relaxed text-pretty text-muted-foreground">
                    {description}
                </DialogDescription>
                {note && (
                    <div className="flex items-center gap-2.5 rounded-[14px] bg-surface-2 px-3.5 py-3 text-[13px] text-foreground">
                        {note}
                    </div>
                )}
                <div className="mt-2 flex justify-end gap-2">
                    <Button
                        variant="secondary"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={processing}
                        data-test="confirm-action"
                    >
                        {confirmIcon}
                        {confirmLabel}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
