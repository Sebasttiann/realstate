import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** Curva de la marca: ease-out suave sin rebotes. */
export const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

const useIsomorphicLayoutEffect =
    typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
        return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Aproximación en JS de cubic-bezier(0.22, 1, 0.36, 1) (easeOutQuart). */
function easeOut(progress: number): number {
    return 1 - Math.pow(1 - progress, 4);
}

/**
 * Cuenta desde 0 hasta `target` al montar, y desde el valor anterior cuando cambia.
 * El primer render devuelve el valor final para que coincida con el HTML del
 * servidor; con prefers-reduced-motion no anima.
 */
export function useCountUp(target: number, duration = 900): number {
    const [value, setValue] = useState(target);
    // Último valor mostrado; empieza en 0 para que la primera animación cuente desde cero.
    const shown = useRef(0);

    useIsomorphicLayoutEffect(() => {
        const from = shown.current;

        if (prefersReducedMotion() || from === target) {
            shown.current = target;
            setValue(target);

            return;
        }

        let frame = 0;
        const start = performance.now();
        setValue(from);

        const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            shown.current = Math.round(
                from + (target - from) * easeOut(progress),
            );
            setValue(shown.current);

            if (progress < 1) {
                frame = requestAnimationFrame(tick);
            }
        };

        frame = requestAnimationFrame(tick);

        // Si el navegador no pinta (pestaña en segundo plano), asegura el valor final.
        const fallback = window.setTimeout(() => {
            shown.current = target;
            setValue(target);
        }, duration + 150);

        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(fallback);
        };
    }, [target, duration]);

    return value;
}
