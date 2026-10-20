import { Form, Link } from '@inertiajs/react';
import {
    Check,
    CircleAlert,
    ImageUp,
    Minus,
    Plus,
    Search,
    UserPlus,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import FormField from '@/components/form-field';
import PropertyImageManager from '@/components/property-image-manager';
import AvatarInitials from '@/components/th/avatar-initials';
import { Segmented } from '@/components/th/chip';
import ThBadge from '@/components/th/th-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type {
    AdminProperty,
    AmenityOption,
    OwnerOption,
    PropertyOptions,
} from '@/types/models';

type FormDefinition = {
    action: string;
    method: 'get' | 'post' | 'put' | 'patch' | 'delete';
};

type Props = {
    form: FormDefinition;
    options: PropertyOptions;
    amenities: AmenityOption[];
    owners: OwnerOption[];
    property?: AdminProperty;
    cancelHref: string;
    submitLabel: string;
};

/** Secciones del formulario y los campos que pertenecen a cada una. */
const SECTIONS = [
    {
        id: 'basicos',
        label: 'Datos básicos',
        fields: [
            'title',
            'short_description',
            'property_type',
            'operation_type',
        ],
    },
    {
        id: 'ubicacion',
        label: 'Ubicación',
        fields: [
            'country',
            'region',
            'province',
            'district',
            'address',
            'reference',
            'latitude',
            'longitude',
        ],
    },
    {
        id: 'caracteristicas',
        label: 'Características',
        fields: [
            'total_area',
            'built_area',
            'bedrooms',
            'bathrooms',
            'parking_spaces',
            'floors',
            'floor_number',
            'age_years',
            'description',
            'amenities',
        ],
    },
    { id: 'fotos', label: 'Fotos', fields: ['images'] },
    { id: 'precio', label: 'Precio', fields: ['currency', 'price'] },
    { id: 'propietario', label: 'Propietario', fields: ['owner_id'] },
    {
        id: 'publicacion',
        label: 'Publicación',
        fields: ['publication_status', 'commercial_status'],
    },
] as const;

function sectionHasError(
    fields: readonly string[],
    errors: Record<string, string>,
) {
    return Object.keys(errors).some((key) =>
        fields.some((field) => key === field || key.startsWith(`${field}.`)),
    );
}

function Section({
    number,
    id,
    title,
    description,
    children,
    className,
}: {
    number: number;
    id: string;
    title: string;
    description: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            id={id}
            className={cn(
                'th-card flex scroll-mt-6 flex-col gap-[18px] p-6',
                className,
            )}
        >
            <div className="flex items-start gap-3">
                <span className="grid size-7 flex-none place-items-center rounded-full bg-surface-2 font-display text-[13px] font-bold">
                    {number}
                </span>
                <div>
                    <h2 className="m-0 text-[17px] font-bold">{title}</h2>
                    <p className="mt-[3px] text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>
            {children}
        </section>
    );
}

/** Contador − n + con valor en un input oculto. */
function Stepper({
    name,
    label,
    defaultValue,
    error,
}: {
    name: string;
    label: string;
    defaultValue: number | null | undefined;
    error?: string;
}) {
    const [value, setValue] = useState<number | null>(defaultValue ?? null);
    const step = (delta: number) =>
        setValue((current) =>
            Math.max(0, Math.min(100, (current ?? 0) + delta)),
        );

    return (
        <FormField label={label} htmlFor={`${name}-value`} error={error}>
            <div className="flex h-11 items-center overflow-hidden rounded-[12px] border border-border bg-surface">
                <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={`Restar ${label.toLowerCase()}`}
                    className="grid size-11 place-items-center text-muted-foreground hover:bg-surface-2"
                >
                    <Minus className="size-4" />
                </button>
                <output
                    id={`${name}-value`}
                    className="flex-1 text-center text-base font-semibold tabular-nums"
                >
                    {value ?? '—'}
                </output>
                <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={`Sumar ${label.toLowerCase()}`}
                    className="grid size-11 place-items-center text-foreground hover:bg-surface-2"
                >
                    <Plus className="size-4" />
                </button>
            </div>
            <input type="hidden" name={name} value={value ?? ''} />
        </FormField>
    );
}

/** Interruptor tipo switch con valor booleano en un input oculto. */
function SwitchRow({
    name,
    label,
    description,
    defaultChecked,
}: {
    name: string;
    label: string;
    description?: string;
    defaultChecked?: boolean;
}) {
    const [on, setOn] = useState(!!defaultChecked);

    return (
        <div className="flex items-center gap-3 rounded-2xl border border-border px-4 py-3.5">
            <div className="flex-1">
                <div className="text-[15px] font-semibold">{label}</div>
                {description && (
                    <div className="text-[13px] text-muted-foreground">
                        {description}
                    </div>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={label}
                onClick={() => setOn((value) => !value)}
                className={cn(
                    'relative h-[26px] w-11 flex-none rounded-full transition-colors duration-150',
                    on ? 'bg-success' : 'bg-stone-300',
                )}
            >
                <span
                    className={cn(
                        'absolute top-[3px] size-5 rounded-full bg-surface shadow-[var(--th-shadow-sm)] transition-[left] duration-150',
                        on ? 'left-[21px]' : 'left-[3px]',
                    )}
                />
            </button>
            <input type="hidden" name={name} value={on ? '1' : '0'} />
        </div>
    );
}

/** Buscador de propietarios del Directorio con valor en un input oculto. */
function OwnerPicker({
    owners,
    defaultValue,
    error,
}: {
    owners: OwnerOption[];
    defaultValue: number | null | undefined;
    error?: string;
}) {
    const [selected, setSelected] = useState<number | null>(
        defaultValue ?? null,
    );
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const current = owners.find((owner) => owner.id === selected);

    const matches = useMemo(() => {
        const term = query.trim().toLowerCase();

        return owners
            .filter(
                (owner) =>
                    term === '' || owner.name.toLowerCase().includes(term),
            )
            .slice(0, 6);
    }, [owners, query]);

    const highlight = (name: string) => {
        const term = query.trim();
        const at = term ? name.toLowerCase().indexOf(term.toLowerCase()) : -1;

        if (at < 0) {
            return name;
        }

        return (
            <>
                {name.slice(0, at)}
                <span className="text-primary">
                    {name.slice(at, at + term.length)}
                </span>
                {name.slice(at + term.length)}
            </>
        );
    };

    return (
        <div className="relative">
            <input type="hidden" name="owner_id" value={selected ?? ''} />

            {current && !open ? (
                // En móvil los botones bajan a su propia fila para no cortar el nombre.
                <div className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-3 sm:flex-row sm:items-center sm:py-2.5">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <AvatarInitials name={current.name} />
                        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                            <div className="line-clamp-2 text-sm leading-snug font-semibold">
                                {current.name}
                            </div>
                            <ThBadge tone="soft">Propietario</ThBadge>
                        </div>
                    </div>
                    <div className="flex gap-2 border-t border-border pt-3 sm:border-0 sm:pt-0">
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            className="flex-1 sm:flex-none"
                            onClick={() => setOpen(true)}
                        >
                            Cambiar
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="flex-1 sm:flex-none"
                            onClick={() => setSelected(null)}
                        >
                            Quitar
                        </Button>
                    </div>
                </div>
            ) : (
                <div
                    className={cn(
                        'flex h-11 items-center gap-2.5 rounded-[12px] border bg-surface px-3.5',
                        open
                            ? 'border-primary shadow-[var(--th-focus-ring)]'
                            : error
                              ? 'border-error'
                              : 'border-border',
                    )}
                >
                    <Search className="size-4 flex-none text-muted-foreground" />
                    <input
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setOpen(true);
                        }}
                        onFocus={() => setOpen(true)}
                        onBlur={() =>
                            window.setTimeout(() => setOpen(false), 150)
                        }
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                            }
                        }}
                        placeholder="Busca en el Directorio por nombre"
                        aria-label="Buscar propietario"
                        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                    />
                </div>
            )}

            {open && (
                <div className="absolute inset-x-0 top-[52px] z-20 rounded-2xl border border-border bg-surface p-1.5 shadow-[var(--th-shadow-md)]">
                    {matches.length === 0 && (
                        <p className="m-0 px-2.5 py-2 text-sm text-muted-foreground">
                            No hay propietarios con ese nombre.
                        </p>
                    )}
                    {matches.map((owner) => (
                        <button
                            key={owner.id}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                                setSelected(owner.id);
                                setQuery('');
                                setOpen(false);
                            }}
                            className={cn(
                                'flex w-full items-center gap-3 rounded-[12px] p-2.5 text-left hover:bg-surface-2',
                                owner.id === selected && 'bg-surface-2',
                            )}
                        >
                            <AvatarInitials
                                name={owner.name}
                                className="size-[34px]"
                            />
                            <span className="flex-1 text-sm font-semibold">
                                {highlight(owner.name)}
                            </span>
                            {owner.id === selected && (
                                <Check className="size-4 text-primary" />
                            )}
                        </button>
                    ))}
                    <div className="mx-1.5 my-1 h-px bg-border" />
                    <a
                        href={ContactController.create.url({
                            query: { type: 'owner' },
                        })}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2.5 p-2.5 text-sm font-semibold text-primary"
                    >
                        <UserPlus className="size-4" />
                        Crear nuevo propietario
                        {query.trim() ? ` «${query.trim()}»` : ''}
                    </a>
                </div>
            )}
        </div>
    );
}

/** Subida de fotos al crear: zona de arrastre con el input de archivos real. */
function CreatePhotos({ error }: { error?: string }) {
    const [names, setNames] = useState<string[]>([]);

    return (
        <div className="flex flex-col gap-2.5">
            <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] border-dashed border-stone-300 bg-page p-5 transition-colors hover:border-primary">
                <span className="grid size-11 flex-none place-items-center rounded-full bg-surface text-foreground">
                    <ImageUp className="size-5" />
                </span>
                <span className="flex-1">
                    <span className="block text-[15px] font-semibold">
                        Arrastra fotos aquí o{' '}
                        <span className="text-primary">
                            selecciona archivos
                        </span>
                    </span>
                    <span className="block text-[13px] text-muted-foreground">
                        JPG, PNG o WebP hasta 5 MB · máximo 20 fotos · la
                        primera será la portada
                    </span>
                </span>
                <span className="hidden text-[13px] font-semibold text-muted-foreground sm:block">
                    {names.length} de 20
                </span>
                <input
                    id="images"
                    name="images[]"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) =>
                        setNames(
                            Array.from(event.target.files ?? []).map(
                                (file) => file.name,
                            ),
                        )
                    }
                />
            </label>
            {names.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {names.map((name, index) => (
                        <ThBadge
                            key={`${name}-${index}`}
                            tone={index === 0 ? 'soft' : 'neutral'}
                        >
                            {index === 0 ? `Portada · ${name}` : name}
                        </ThBadge>
                    ))}
                </div>
            )}
            {error && (
                <span className="flex items-center gap-1.5 text-xs font-medium text-error">
                    <CircleAlert className="size-3.5" />
                    {error}
                </span>
            )}
        </div>
    );
}

export default function PropertyForm({
    form,
    options,
    amenities,
    owners,
    property,
    cancelHref,
    submitLabel,
}: Props) {
    const [operation, setOperation] = useState(
        property?.operation_type ?? 'sale',
    );
    const [currency, setCurrency] = useState(property?.currency ?? 'USD');
    const [description, setDescription] = useState(property?.description ?? '');
    const currencySymbol = currency === 'PEN' ? 'S/' : 'US$';

    return (
        <Form
            {...form}
            encType={property ? undefined : 'multipart/form-data'}
            options={{ preserveScroll: true }}
            className="relative grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]"
        >
            {({ processing, errors }) => {
                const errorBag = errors as Record<string, string>;
                const pending = SECTIONS.filter((section) =>
                    sectionHasError(section.fields, errorBag),
                );
                const imageError =
                    errorBag.images ??
                    Object.entries(errorBag).find(([key]) =>
                        key.startsWith('images.'),
                    )?.[1];

                return (
                    <>
                        <nav
                            aria-label="Secciones del formulario"
                            className="th-card sticky top-0 hidden flex-col gap-0.5 p-3 lg:flex"
                        >
                            {SECTIONS.map((section, index) => {
                                const hasError = sectionHasError(
                                    section.fields,
                                    errorBag,
                                );

                                return (
                                    <a
                                        key={section.id}
                                        href={`#${section.id}`}
                                        className={cn(
                                            'flex items-center gap-2.5 rounded-full px-2.5 py-[9px] text-sm font-semibold transition-colors hover:bg-surface-2',
                                            hasError
                                                ? 'text-error'
                                                : 'text-foreground',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'grid size-[22px] flex-none place-items-center rounded-full text-[11px] font-bold',
                                                hasError
                                                    ? 'bg-error text-surface'
                                                    : 'bg-surface-2 text-foreground',
                                            )}
                                        >
                                            {hasError ? '!' : index + 1}
                                        </span>
                                        {section.label}
                                    </a>
                                );
                            })}
                        </nav>

                        <div className="flex max-w-[860px] flex-col gap-4 pb-28">
                            <Section
                                number={1}
                                id="basicos"
                                title="Datos básicos"
                                description="Cómo se verá la propiedad en el listado y el portal."
                            >
                                <FormField
                                    label="Título"
                                    htmlFor="title"
                                    error={errors.title}
                                    hint="Sugerido: tipo + operación + distrito."
                                >
                                    <Input
                                        id="title"
                                        name="title"
                                        required
                                        defaultValue={property?.title}
                                        placeholder="Departamento en venta en Miraflores"
                                        aria-invalid={!!errors.title}
                                    />
                                </FormField>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <FormField
                                        label="Tipo"
                                        htmlFor="property_type"
                                        error={errors.property_type}
                                    >
                                        <NativeSelect
                                            id="property_type"
                                            name="property_type"
                                            defaultValue={
                                                property?.property_type ??
                                                'apartment'
                                            }
                                        >
                                            {options.property_types.map(
                                                (option) => (
                                                    <option
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </option>
                                                ),
                                            )}
                                        </NativeSelect>
                                    </FormField>
                                    <div className="flex flex-col gap-1.5">
                                        <span className="th-label">
                                            Operación
                                        </span>
                                        <Segmented
                                            value={operation}
                                            onChange={setOperation}
                                            options={options.operation_types.map(
                                                (option) => ({
                                                    value: option.value,
                                                    label: option.label,
                                                }),
                                            )}
                                        />
                                        <input
                                            type="hidden"
                                            name="operation_type"
                                            value={operation}
                                        />
                                    </div>
                                </div>
                                <FormField
                                    label="Descripción corta"
                                    htmlFor="short_description"
                                    error={errors.short_description}
                                    hint="Se muestra en las tarjetas del portal. Máximo 300 caracteres."
                                >
                                    <Input
                                        id="short_description"
                                        name="short_description"
                                        maxLength={300}
                                        defaultValue={
                                            property?.short_description ?? ''
                                        }
                                    />
                                </FormField>
                            </Section>

                            <Section
                                number={2}
                                id="ubicacion"
                                title="Ubicación"
                                description="La dirección exacta solo se muestra en el portal si lo activas."
                            >
                                <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                                    <FormField
                                        label="Dirección"
                                        htmlFor="address"
                                        error={errors.address}
                                    >
                                        <Input
                                            id="address"
                                            name="address"
                                            defaultValue={
                                                property?.address ?? ''
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        label="Distrito"
                                        htmlFor="district"
                                        error={errors.district}
                                    >
                                        <Input
                                            id="district"
                                            name="district"
                                            required
                                            defaultValue={property?.district}
                                            placeholder="Miraflores"
                                            aria-invalid={!!errors.district}
                                        />
                                    </FormField>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <FormField
                                        label="Provincia"
                                        htmlFor="province"
                                        error={errors.province}
                                    >
                                        <Input
                                            id="province"
                                            name="province"
                                            defaultValue={
                                                property?.province ?? 'Lima'
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        label="Departamento / región"
                                        htmlFor="region"
                                        error={errors.region}
                                    >
                                        <Input
                                            id="region"
                                            name="region"
                                            defaultValue={
                                                property?.region ?? 'Lima'
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        label="País"
                                        htmlFor="country"
                                        error={errors.country}
                                    >
                                        <Input
                                            id="country"
                                            name="country"
                                            required
                                            defaultValue={
                                                property?.country ?? 'Perú'
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField
                                    label="Referencia"
                                    htmlFor="reference"
                                    error={errors.reference}
                                >
                                    <Input
                                        id="reference"
                                        name="reference"
                                        defaultValue={property?.reference ?? ''}
                                        placeholder="Frente al parque, a dos cuadras del Malecón"
                                    />
                                </FormField>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <FormField
                                        label="Latitud"
                                        htmlFor="latitude"
                                        error={errors.latitude}
                                    >
                                        <Input
                                            id="latitude"
                                            name="latitude"
                                            type="number"
                                            step="any"
                                            defaultValue={
                                                property?.latitude ?? ''
                                            }
                                            placeholder="-12.1080"
                                        />
                                    </FormField>
                                    <FormField
                                        label="Longitud"
                                        htmlFor="longitude"
                                        error={errors.longitude}
                                    >
                                        <Input
                                            id="longitude"
                                            name="longitude"
                                            type="number"
                                            step="any"
                                            defaultValue={
                                                property?.longitude ?? ''
                                            }
                                            placeholder="-77.0450"
                                        />
                                    </FormField>
                                </div>
                                <SwitchRow
                                    name="show_exact_address"
                                    label="Mostrar dirección exacta en el portal"
                                    description="Si está apagado, el portal solo muestra el distrito."
                                    defaultChecked={
                                        property?.show_exact_address
                                    }
                                />
                            </Section>

                            <Section
                                number={3}
                                id="caracteristicas"
                                title="Características"
                                description="Datos que se muestran en la ficha."
                            >
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    <FormField
                                        label="Área total (m²)"
                                        htmlFor="total_area"
                                        error={errors.total_area}
                                    >
                                        <Input
                                            id="total_area"
                                            name="total_area"
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            defaultValue={
                                                property?.total_area ?? ''
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        label="Área construida (m²)"
                                        htmlFor="built_area"
                                        error={errors.built_area}
                                    >
                                        <Input
                                            id="built_area"
                                            name="built_area"
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            defaultValue={
                                                property?.built_area ?? ''
                                            }
                                        />
                                    </FormField>
                                    <Stepper
                                        name="bedrooms"
                                        label="Dormitorios"
                                        defaultValue={property?.bedrooms}
                                        error={errors.bedrooms}
                                    />
                                    <Stepper
                                        name="bathrooms"
                                        label="Baños"
                                        defaultValue={property?.bathrooms}
                                        error={errors.bathrooms}
                                    />
                                    <Stepper
                                        name="parking_spaces"
                                        label="Estacionamientos"
                                        defaultValue={property?.parking_spaces}
                                        error={errors.parking_spaces}
                                    />
                                    <FormField
                                        label="Antigüedad (años)"
                                        htmlFor="age_years"
                                        error={errors.age_years}
                                    >
                                        <Input
                                            id="age_years"
                                            name="age_years"
                                            type="number"
                                            min={0}
                                            defaultValue={
                                                property?.age_years ?? ''
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        label="Número de pisos"
                                        htmlFor="floors"
                                        error={errors.floors}
                                    >
                                        <Input
                                            id="floors"
                                            name="floors"
                                            type="number"
                                            min={0}
                                            defaultValue={
                                                property?.floors ?? ''
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        label="Piso donde se ubica"
                                        htmlFor="floor_number"
                                        error={errors.floor_number}
                                    >
                                        <Input
                                            id="floor_number"
                                            name="floor_number"
                                            type="number"
                                            min={0}
                                            defaultValue={
                                                property?.floor_number ?? ''
                                            }
                                        />
                                    </FormField>
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-3">
                                    <SwitchRow
                                        name="has_elevator"
                                        label="Ascensor"
                                        defaultChecked={property?.has_elevator}
                                    />
                                    <SwitchRow
                                        name="is_furnished"
                                        label="Amoblado"
                                        defaultChecked={property?.is_furnished}
                                    />
                                    <SwitchRow
                                        name="pets_allowed"
                                        label="Acepta mascotas"
                                        defaultChecked={property?.pets_allowed}
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="th-label">
                                        Comodidades
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {amenities.map((amenity) => (
                                            <label
                                                key={amenity.id}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-[7px] text-sm font-semibold transition-colors hover:bg-surface-2 has-[:checked]:border-transparent has-[:checked]:bg-primary-soft has-[:checked]:text-primary has-[:focus-visible]:shadow-[var(--th-focus-ring)]"
                                            >
                                                <input
                                                    type="checkbox"
                                                    name="amenities[]"
                                                    value={amenity.id}
                                                    defaultChecked={property?.amenity_ids?.includes(
                                                        amenity.id,
                                                    )}
                                                    className="peer sr-only"
                                                />
                                                <Check className="hidden size-3.5 peer-checked:block" />
                                                {amenity.name}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <FormField
                                    label="Descripción"
                                    htmlFor="description"
                                    error={errors.description}
                                >
                                    <Textarea
                                        id="description"
                                        name="description"
                                        rows={6}
                                        maxLength={10000}
                                        value={description}
                                        onChange={(event) =>
                                            setDescription(event.target.value)
                                        }
                                    />
                                    <span className="self-end text-xs font-medium text-muted-foreground">
                                        {description.length.toLocaleString(
                                            'en-US',
                                        )}{' '}
                                        / 10,000
                                    </span>
                                </FormField>
                            </Section>

                            <Section
                                number={4}
                                id="fotos"
                                title="Fotos"
                                description={
                                    property
                                        ? 'Usa las flechas para reordenar. La primera es la portada.'
                                        : 'La primera foto será la portada. Luego podrás reordenarlas.'
                                }
                            >
                                {property ? (
                                    <PropertyImageManager
                                        propertyId={property.id}
                                        images={property.images ?? []}
                                    />
                                ) : (
                                    <CreatePhotos error={imageError} />
                                )}
                            </Section>

                            <Section
                                number={5}
                                id="precio"
                                title="Precio"
                                description={
                                    operation === 'rent'
                                        ? 'Monto mensual en la moneda original.'
                                        : 'Elige la moneda original del precio de venta.'
                                }
                            >
                                <div className="grid items-start gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
                                    <div className="flex flex-col gap-1.5">
                                        <span className="th-label">Moneda</span>
                                        <Segmented
                                            value={currency}
                                            onChange={setCurrency}
                                            options={options.currencies.map(
                                                (option) => ({
                                                    value: option.value,
                                                    label:
                                                        option.value === 'PEN'
                                                            ? 'S/'
                                                            : 'US$',
                                                }),
                                            )}
                                        />
                                        <input
                                            type="hidden"
                                            name="currency"
                                            value={currency}
                                        />
                                    </div>
                                    <FormField
                                        label={
                                            operation === 'rent'
                                                ? 'Alquiler mensual'
                                                : 'Monto de venta'
                                        }
                                        htmlFor="price"
                                        error={errors.price}
                                    >
                                        <div className="flex h-11 items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3.5 focus-within:border-primary focus-within:shadow-[var(--th-focus-ring)]">
                                            <span className="text-base font-semibold text-muted-foreground">
                                                {currencySymbol}
                                            </span>
                                            <input
                                                id="price"
                                                name="price"
                                                type="number"
                                                step="0.01"
                                                min={0}
                                                required
                                                defaultValue={
                                                    property
                                                        ? Number(property.price)
                                                        : undefined
                                                }
                                                className="min-w-0 flex-1 bg-transparent font-display text-lg font-bold tabular-nums outline-none"
                                            />
                                        </div>
                                    </FormField>
                                </div>
                            </Section>

                            <Section
                                number={6}
                                id="propietario"
                                title="Propietario"
                                description="Busca en el Directorio o crea un contacto nuevo."
                                className="relative z-[2]"
                            >
                                <OwnerPicker
                                    owners={owners}
                                    defaultValue={property?.owner_id}
                                    error={errors.owner_id}
                                />
                                {errors.owner_id && (
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-error">
                                        <CircleAlert className="size-3.5" />
                                        {errors.owner_id}
                                    </span>
                                )}
                            </Section>

                            <Section
                                number={7}
                                id="publicacion"
                                title="Publicación"
                                description="Puedes cambiarlo después desde el listado."
                            >
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {[
                                        {
                                            value: 'draft',
                                            title: 'Borrador',
                                            text: 'Solo visible en el panel.',
                                        },
                                        {
                                            value: 'published',
                                            title: 'Publicada',
                                            text: 'Visible en el portal público y lista para compartir.',
                                        },
                                    ].map((choice) => (
                                        <label
                                            key={choice.value}
                                            className="flex cursor-pointer gap-3 rounded-2xl border border-border p-4 transition-colors has-[:checked]:border-[1.5px] has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:focus-visible]:shadow-[var(--th-focus-ring)]"
                                        >
                                            <input
                                                type="radio"
                                                name="publication_status"
                                                value={choice.value}
                                                defaultChecked={
                                                    (property?.publication_status ??
                                                        'draft') ===
                                                    choice.value
                                                }
                                                className="peer sr-only"
                                            />
                                            <span className="mt-0.5 size-[18px] flex-none rounded-full border-[1.5px] border-stone-400 bg-surface peer-checked:border-[5px] peer-checked:border-primary" />
                                            <span>
                                                <span className="block text-[15px] font-semibold">
                                                    {choice.title}
                                                </span>
                                                <span className="mt-0.5 block text-[13px] text-muted-foreground">
                                                    {choice.text}
                                                </span>
                                            </span>
                                        </label>
                                    ))}
                                </div>
                                {errors.publication_status && (
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-error">
                                        <CircleAlert className="size-3.5" />
                                        {errors.publication_status}
                                    </span>
                                )}
                                <FormField
                                    label="Estado comercial"
                                    htmlFor="commercial_status"
                                    error={errors.commercial_status}
                                    className="sm:max-w-xs"
                                >
                                    <NativeSelect
                                        id="commercial_status"
                                        name="commercial_status"
                                        defaultValue={
                                            property?.commercial_status ??
                                            'available'
                                        }
                                    >
                                        {options.commercial_statuses.map(
                                            (option) => (
                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </option>
                                            ),
                                        )}
                                    </NativeSelect>
                                </FormField>
                            </Section>
                        </div>

                        <div
                            data-th-savebar
                            className="sticky bottom-24 z-[6] flex flex-wrap items-center gap-2.5 rounded-[20px] border border-border bg-surface py-3 pr-3.5 pl-[22px] shadow-[var(--th-shadow-md)] lg:bottom-0 lg:col-start-2"
                        >
                            <span className="flex flex-1 items-center gap-2 text-[13px] font-medium text-muted-foreground">
                                {pending.length > 0 ? (
                                    <>
                                        <CircleAlert className="size-[15px] flex-none text-error" />
                                        <span>
                                            <span className="font-semibold text-error">
                                                Revisa{' '}
                                                {pending.length === 1
                                                    ? '1 sección'
                                                    : `${pending.length} secciones`}
                                            </span>{' '}
                                            ·{' '}
                                            {pending
                                                .map((section) => section.label)
                                                .join(', ')}
                                        </span>
                                    </>
                                ) : property ? (
                                    `${property.code} · Los cambios se aplican al guardar.`
                                ) : (
                                    'El código PROP se asigna al guardar.'
                                )}
                            </span>
                            <Button variant="ghost" asChild>
                                <Link href={cancelHref}>Cancelar</Link>
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="save-property"
                            >
                                {processing && <Spinner />}
                                {submitLabel}
                            </Button>
                        </div>
                    </>
                );
            }}
        </Form>
    );
}
