import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/** Espera antes de mostrar el skeleton: si Laravel responde rápido no parpadea. */
const SHOW_DELAY_MS = 180;

/**
 * Skeleton con shimmer que cubre el contenido mientras Laravel responde a un
 * cambio de página. No aparece en filtros ni acciones que conservan el estado.
 */
export default function PageSkeleton() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let timer: number | undefined;

        const removeStart = router.on('start', (event) => {
            const visit = event.detail.visit;

            if (
                visit.method !== 'get' ||
                visit.preserveState ||
                visit.prefetch
            ) {
                return;
            }

            window.clearTimeout(timer);
            timer = window.setTimeout(() => setVisible(true), SHOW_DELAY_MS);
        });

        const removeFinish = router.on('finish', () => {
            window.clearTimeout(timer);
            setVisible(false);
        });

        return () => {
            window.clearTimeout(timer);
            removeStart();
            removeFinish();
        };
    }, []);

    if (!visible) {
        return null;
    }

    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Cargando"
            className="th-fade-in absolute inset-0 z-20 flex flex-col gap-5 bg-page px-4 pt-4 sm:px-6 lg:px-7 lg:pt-6"
        >
            <div className="flex flex-col gap-2.5">
                <div className="th-skeleton h-7 w-72 max-w-full" />
                <div className="th-skeleton h-3.5 w-[420px] max-w-full" />
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
                {Array.from({ length: 7 }, (_, index) => (
                    <div
                        key={index}
                        className={
                            index > 3
                                ? 'hidden flex-col gap-3 rounded-[20px] border border-border bg-surface p-[18px] xl:flex'
                                : 'flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-[18px]'
                        }
                    >
                        <div className="th-skeleton h-3 w-[70%]" />
                        <div className="th-skeleton h-7 w-[45%]" />
                    </div>
                ))}
            </div>
            <div className="flex flex-col gap-[18px] rounded-[20px] border border-border bg-surface p-5">
                <div className="th-skeleton h-[18px] w-40" />
                {Array.from({ length: 6 }, (_, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <div className="th-skeleton size-10 flex-none rounded-[10px]" />
                        <div className="flex flex-1 flex-col gap-2">
                            <div className="th-skeleton h-3 w-[65%]" />
                            <div className="th-skeleton h-2.5 w-[40%]" />
                        </div>
                        <div className="th-skeleton h-[22px] w-[84px] rounded-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}
