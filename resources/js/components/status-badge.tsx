import ThBadge from '@/components/th/th-badge';
import type { BadgeTone } from '@/components/th/th-badge';

/** Tono de cada estado del sistema según el diseño TuHogar. */
const TONE_BY_STATUS: Record<string, BadgeTone> = {
    // Estado comercial
    available: 'success',
    reserved: 'warning',
    sold: 'neutral',
    rented: 'soft',
    inactive: 'neutral',
    // Publicación
    draft: 'neutral',
    published: 'success',
    // Consultas
    new: 'info',
    contacted: 'soft',
    in_progress: 'warning',
    closed: 'success',
    discarded: 'neutral',
    // Directorio
    active: 'success',
    client: 'info',
    lead: 'warning',
    owner: 'soft',
    broker: 'neutral',
    supplier: 'outline',
};

export function toneFor(status: string): BadgeTone {
    return TONE_BY_STATUS[status] ?? 'neutral';
}

export default function StatusBadge({
    status,
    label,
    className,
}: {
    status: string;
    label: string;
    className?: string;
}) {
    return (
        <ThBadge tone={toneFor(status)} className={className}>
            {label}
        </ThBadge>
    );
}
