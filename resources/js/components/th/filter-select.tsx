import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Option } from '@/types/models';

/**
 * Filtro desplegable en píldora: «Operación  Venta ⌄».
 * Es un <select> nativo para que funcione dentro de formularios GET.
 */
export default function FilterSelect({
    name,
    label,
    allLabel,
    options,
    value,
    onChange,
}: {
    name: string;
    label: string;
    allLabel: string;
    options: Option[];
    value?: string;
    onChange?: (value: string) => void;
}) {
    const selected = options.find((option) => option.value === value);

    return (
        <label
            className={cn(
                'relative inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border bg-surface pr-3 pl-4 text-sm whitespace-nowrap transition-colors hover:bg-surface-2',
                selected ? 'border-primary' : 'border-border',
            )}
        >
            <span className="text-muted-foreground">{label}</span>
            <span className="font-semibold">
                {selected ? selected.label : allLabel}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
            <select
                name={name}
                value={value ?? ''}
                onChange={(event) => onChange?.(event.target.value)}
                aria-label={label}
                className="absolute inset-0 cursor-pointer opacity-0"
            >
                <option value="">{allLabel}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}
