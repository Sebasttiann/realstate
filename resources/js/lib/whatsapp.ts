/**
 * Enlace de WhatsApp (wa.me) para un teléfono peruano o internacional.
 * Los números de 9 dígitos se asumen móviles de Perú (+51).
 */
export function whatsappUrl(
    phone: string | null | undefined,
    message?: string,
): string | null {
    if (!phone) {
        return null;
    }

    let digits = phone.replace(/\D+/g, '');

    if (digits.length < 6) {
        return null;
    }

    if (digits.length === 9) {
        digits = `51${digits}`;
    }

    const text = message ? `?text=${encodeURIComponent(message)}` : '';

    return `https://wa.me/${digits}${text}`;
}

/** Formato de teléfono peruano: +51 987 654 321. */
export function formatPhone(phone: string | null | undefined): string {
    if (!phone) {
        return '—';
    }

    const digits = phone.replace(/\D+/g, '');

    if (digits.length === 9) {
        return `+51 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    }

    if (digits.length === 11 && digits.startsWith('51')) {
        return `+51 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
    }

    return phone;
}

export function initials(name: string | null | undefined): string {
    if (!name) {
        return '?';
    }

    const words = name
        .replace(/^(Sr|Sra|Srta|Lic|Dr|Dra|Ing)\.?\s+/i, '')
        .trim()
        .split(/\s+/);

    return ((words[0]?.[0] ?? '') + (words[1]?.[0] ?? '')).toUpperCase();
}
