export function formatPrice(symbol: string, price: string | number): string {
    const value = Number(price);

    return `${symbol} ${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatNumber(value: string | number | null): string {
    if (value === null) {
        return '—';
    }

    return Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** Fecha corta peruana: 14/10/2026. */
export function formatDate(iso: string | null | undefined): string {
    if (!iso) {
        return '—';
    }

    return new Date(iso).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

export function formatTime(iso: string | null | undefined): string {
    if (!iso) {
        return '';
    }

    return new Date(iso).toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatDateTime(iso: string | null | undefined): string {
    if (!iso) {
        return '—';
    }

    return `${formatDate(iso)}, ${formatTime(iso)}`;
}

/** «Lunes 19 de octubre de 2026». */
export function formatLongDate(date: Date = new Date()): string {
    const text = date.toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return text.charAt(0).toUpperCase() + text.slice(1).replace(',', '');
}

/** Tiempo relativo corto: «hace 5 min», «hace 2 h», «hace 3 días». */
export function timeAgo(iso: string | null | undefined): string {
    if (!iso) {
        return '';
    }

    const seconds = Math.max(
        0,
        Math.round((Date.now() - new Date(iso).getTime()) / 1000),
    );

    if (seconds < 60) {
        return 'hace un momento';
    }

    const minutes = Math.round(seconds / 60);

    if (minutes < 60) {
        return `hace ${minutes} min`;
    }

    const hours = Math.round(minutes / 60);

    if (hours < 24) {
        return `hace ${hours} h`;
    }

    const days = Math.round(hours / 24);

    if (days < 30) {
        return days === 1 ? 'ayer' : `hace ${days} días`;
    }

    return formatDate(iso);
}

export function greeting(name: string, date: Date = new Date()): string {
    const hour = date.getHours();
    const first = name.split(/\s+/)[0] ?? name;

    if (hour < 12) {
        return `Buenos días, ${first}`;
    }

    if (hour < 19) {
        return `Buenas tardes, ${first}`;
    }

    return `Buenas noches, ${first}`;
}

export function formatArea(area: string | null): string | null {
    if (area === null) {
        return null;
    }

    return `${formatNumber(area)} m²`;
}
