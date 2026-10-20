import { router } from '@inertiajs/react';

export type QueryValues = Record<string, string | number | undefined | null>;

/** Quita los valores vacíos para no ensuciar la URL. */
export function cleanQuery(values: QueryValues): Record<string, string> {
    const query: Record<string, string> = {};

    for (const [key, value] of Object.entries(values)) {
        if (value !== undefined && value !== null && value !== '') {
            query[key] = String(value);
        }
    }

    return query;
}

/** Navega a la misma pantalla con nuevos filtros (sin perder el scroll). */
export function visitWithFilters(url: string, values: QueryValues): void {
    router.get(url, cleanQuery(values), {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}
