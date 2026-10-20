import { Head, Link } from '@inertiajs/react';
import {
    Camera,
    LayoutGrid,
    List,
    MapPin,
    MessageSquare,
    Plus,
    Search,
    SearchX,
    X,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import PaginationLinks from '@/components/pagination-links';
import PropertyActionsMenu from '@/components/property-actions-menu';
import StatusBadge from '@/components/status-badge';
import { Isotipo } from '@/components/th/brand-logo';
import { Segmented } from '@/components/th/chip';
import EmptyState from '@/components/th/empty-state';
import FilterSelect from '@/components/th/filter-select';
import PageHeader from '@/components/th/page-header';
import { Button } from '@/components/ui/button';
import { formatArea, formatPrice } from '@/lib/format';
import { cleanQuery, visitWithFilters } from '@/lib/query';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { AdminProperty, Paginated, PropertyOptions } from '@/types/models';

type Filters = {
    q?: string;
    operation?: string;
    commercial?: string;
    publication?: string;
    view?: string;
};

type Props = {
    properties: Paginated<AdminProperty>;
    filters: Filters;
    options: PropertyOptions;
    summary: { total: number; published: number; draft: number };
};

function meta(property: AdminProperty): string {
    return [
        property.property_label,
        property.district,
        property.bedrooms !== null ? `${property.bedrooms} dorm.` : null,
        formatArea(property.built_area ?? property.total_area),
    ]
        .filter(Boolean)
        .join(' · ');
}

function Price({
    property,
    size = 'md',
}: {
    property: AdminProperty;
    size?: 'md' | 'lg';
}) {
    return (
        <span
            className={cn(
                'font-display font-bold whitespace-nowrap tabular-nums',
                size === 'lg' ? 'text-[22px] leading-tight' : 'text-[15px]',
            )}
        >
            {formatPrice(property.currency_symbol, property.price)}
            {property.operation_type === 'rent' && (
                <span className="font-sans text-[11px] font-medium text-muted-foreground">
                    /mes
                </span>
            )}
        </span>
    );
}

function InquiriesPill({ property }: { property: AdminProperty }) {
    const count = property.inquiries_count ?? 0;

    if (count === 0) {
        return (
            <span className="inline-flex items-center gap-1.5 px-[11px] py-1 text-[13px] font-medium text-muted-foreground">
                <MessageSquare className="size-3.5" />0
            </span>
        );
    }

    return (
        <Link
            href={InquiryController.index.url({
                query: { property: property.code },
            })}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-[11px] py-1 text-[13px] font-bold text-primary"
        >
            <MessageSquare className="size-3.5" />
            {count}
        </Link>
    );
}

function TableView({ properties }: { properties: AdminProperty[] }) {
    const columns =
        'grid-cols-[64px_minmax(0,1fr)_80px_150px_108px_104px_88px_36px]';

    return (
        <div className="overflow-x-auto">
            <div className="min-w-[960px]">
                <div
                    className={cn(
                        'th-label grid gap-3.5 border-b border-border bg-page px-5 py-2.5',
                        columns,
                    )}
                >
                    <span>Foto</span>
                    <span>Propiedad</span>
                    <span>Operación</span>
                    <span className="text-right">Precio</span>
                    <span>Estado</span>
                    <span>Publicación</span>
                    <span className="text-center">Consultas</span>
                    <span />
                </div>
                {properties.map((property) => (
                    <div
                        key={property.id}
                        className={cn(
                            'th-row grid items-center gap-3.5 border-b border-border px-5 py-[9px] text-[13px] last:border-b-0',
                            columns,
                        )}
                    >
                        <Link
                            href={PropertyController.show.url(property.id)}
                            className="th-zoom relative h-12 w-16 overflow-hidden rounded-[10px] bg-surface-2"
                        >
                            {property.cover_url ? (
                                <>
                                    <img
                                        src={property.cover_url}
                                        alt=""
                                        loading="lazy"
                                        className="size-full object-cover"
                                    />
                                    <span className="absolute right-1 bottom-1 rounded-full bg-stone-900 px-[5px] py-px text-[10px] font-semibold text-stone-50">
                                        {property.images_count ?? 0}
                                    </span>
                                </>
                            ) : (
                                <span className="flex size-full flex-col items-center justify-center gap-0.5 text-muted-foreground">
                                    <Isotipo className="size-[18px] opacity-45" />
                                    <span className="text-[9px] font-semibold">
                                        Sin foto
                                    </span>
                                </span>
                            )}
                        </Link>
                        <div className="min-w-0">
                            <Link
                                href={PropertyController.show.url(property.id)}
                                className="block truncate text-sm font-semibold hover:text-primary"
                            >
                                {property.title}
                            </Link>
                            <div className="truncate text-muted-foreground">
                                {property.code} · {meta(property)}
                            </div>
                            {property.owner_name && (
                                <div className="truncate text-xs text-muted-foreground">
                                    Propietario:{' '}
                                    {property.owner_id ? (
                                        <Link
                                            href={ContactController.edit.url(
                                                property.owner_id,
                                            )}
                                            className="font-semibold text-primary"
                                        >
                                            {property.owner_name}
                                        </Link>
                                    ) : (
                                        property.owner_name
                                    )}
                                </div>
                            )}
                        </div>
                        <div>{property.operation_label}</div>
                        <div className="text-right">
                            <Price property={property} />
                            <div className="text-xs whitespace-nowrap text-muted-foreground">
                                {property.currency === 'PEN'
                                    ? 'Soles'
                                    : 'Dólares'}
                            </div>
                        </div>
                        <div>
                            <StatusBadge
                                status={property.commercial_status}
                                label={property.commercial_label}
                            />
                        </div>
                        <div>
                            <StatusBadge
                                status={property.publication_status}
                                label={property.publication_label}
                            />
                        </div>
                        <div className="flex justify-center">
                            <InquiriesPill property={property} />
                        </div>
                        <PropertyActionsMenu property={property} />
                    </div>
                ))}
            </div>
        </div>
    );
}

function CardsView({ properties }: { properties: AdminProperty[] }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {properties.map((property) => (
                <article
                    key={property.id}
                    className="th-card th-lift flex flex-col overflow-hidden"
                >
                    <div className="th-zoom relative h-[200px] bg-surface-2">
                        {property.cover_url ? (
                            <>
                                <Link
                                    href={PropertyController.show.url(
                                        property.id,
                                    )}
                                >
                                    <img
                                        src={property.cover_url}
                                        alt={property.title}
                                        loading="lazy"
                                        className="absolute inset-0 size-full object-cover"
                                    />
                                </Link>
                                <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-[5px] rounded-full bg-stone-900 px-[9px] py-[3px] text-[11px] font-semibold text-stone-50">
                                    <Camera className="size-3" />
                                    {property.images_count ?? 0}
                                </span>
                            </>
                        ) : (
                            <Link
                                href={PropertyController.edit.url(property.id)}
                                className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground"
                            >
                                <Isotipo className="size-10 opacity-40" />
                                <span className="text-[13px] font-semibold">
                                    Aún no hay fotos
                                </span>
                                <span className="text-xs font-semibold text-primary">
                                    Subir fotos
                                </span>
                            </Link>
                        )}
                        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-surface px-[11px] py-1 text-xs font-bold text-foreground shadow-[var(--th-shadow-sm)]">
                            {property.operation_label}
                        </span>
                        <PropertyActionsMenu
                            property={property}
                            className="absolute top-2.5 right-2.5 bg-surface shadow-[var(--th-shadow-sm)] hover:bg-surface"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5 px-[18px] py-4">
                        <Link
                            href={PropertyController.show.url(property.id)}
                            className="font-display text-base leading-snug font-bold hover:text-primary"
                        >
                            {property.title}
                        </Link>
                        <div className="flex items-center gap-[5px] text-[13px] text-muted-foreground">
                            <MapPin className="size-[13px]" />
                            {property.district} · {property.code}
                        </div>
                        <div className="mt-1.5">
                            <Price property={property} size="lg" />
                        </div>
                        <div className="mt-2 flex items-center gap-1.5 border-t border-border pt-3">
                            <StatusBadge
                                status={property.commercial_status}
                                label={property.commercial_label}
                            />
                            <StatusBadge
                                status={property.publication_status}
                                label={property.publication_label}
                            />
                            <span
                                className={cn(
                                    'ml-auto inline-flex items-center gap-[5px] text-[13px] font-semibold',
                                    (property.inquiries_count ?? 0) > 0
                                        ? 'text-primary'
                                        : 'text-muted-foreground',
                                )}
                            >
                                <MessageSquare className="size-3.5" />
                                {property.inquiries_count ?? 0}
                            </span>
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}

export default function PropertiesIndex({
    properties,
    filters,
    options,
    summary,
}: Props) {
    const [search, setSearch] = useState(filters.q ?? '');
    const view = filters.view === 'grid' ? 'grid' : 'table';
    const baseUrl = PropertyController.index.url();

    const apply = (changes: Filters) =>
        visitWithFilters(baseUrl, { ...filters, ...changes });

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        apply({ q: search });
    };

    const labelOf = (
        list: { value: string; label: string }[],
        value?: string,
    ) => list.find((option) => option.value === value)?.label;

    const applied = [
        filters.q ? { key: 'q' as const, label: `«${filters.q}»` } : null,
        filters.operation
            ? {
                  key: 'operation' as const,
                  label: labelOf(options.operation_types, filters.operation),
              }
            : null,
        filters.commercial
            ? {
                  key: 'commercial' as const,
                  label: labelOf(
                      options.commercial_statuses,
                      filters.commercial,
                  ),
              }
            : null,
        filters.publication
            ? {
                  key: 'publication' as const,
                  label: labelOf(
                      options.publication_statuses,
                      filters.publication,
                  ),
              }
            : null,
    ].filter((item) => item !== null);

    const viewHref = (value: string) =>
        PropertyController.index.url({
            query: cleanQuery({
                ...filters,
                view: value === 'grid' ? 'grid' : undefined,
            }),
        });

    const clearHref = PropertyController.index.url({
        query: cleanQuery({ view: filters.view }),
    });

    return (
        <>
            <Head title="Propiedades" />
            <div className="flex flex-col gap-4">
                <PageHeader
                    title="Propiedades"
                    count={`${summary.total} propiedades`}
                    subtitle={`${summary.published} publicadas · ${summary.draft} en borrador`}
                    actions={
                        <>
                            {summary.total > 0 && (
                                <Segmented
                                    size="sm"
                                    value={view}
                                    options={[
                                        {
                                            value: 'table',
                                            href: viewHref('table'),
                                            label: (
                                                <>
                                                    <List className="size-[15px]" />
                                                    Tabla
                                                </>
                                            ),
                                        },
                                        {
                                            value: 'grid',
                                            href: viewHref('grid'),
                                            label: (
                                                <>
                                                    <LayoutGrid className="size-[15px]" />
                                                    Grilla
                                                </>
                                            ),
                                        },
                                    ]}
                                />
                            )}
                            <Button asChild>
                                <Link href={PropertyController.create()}>
                                    <Plus /> Nueva propiedad
                                </Link>
                            </Button>
                        </>
                    }
                />

                {summary.total === 0 ? (
                    <EmptyState
                        icon={<Isotipo className="!size-[46px]" />}
                        title="Aún no hay propiedades"
                        description="Registra tu primera propiedad para publicarla en el portal y empezar a recibir consultas."
                        action={
                            <Button asChild>
                                <Link href={PropertyController.create()}>
                                    <Plus /> Nueva propiedad
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <div className="flex flex-col gap-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <form
                                    onSubmit={submitSearch}
                                    className="flex h-10 w-full items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3.5 text-muted-foreground focus-within:border-primary focus-within:shadow-[var(--th-focus-ring)] sm:w-[340px]"
                                >
                                    <Search className="size-4 flex-none" />
                                    <input
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Buscar por título, código o distrito"
                                        aria-label="Buscar propiedades"
                                        className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                                    />
                                </form>
                                <FilterSelect
                                    name="operation"
                                    label="Operación"
                                    allLabel="Todas"
                                    options={options.operation_types}
                                    value={filters.operation}
                                    onChange={(value) =>
                                        apply({ operation: value })
                                    }
                                />
                                <FilterSelect
                                    name="commercial"
                                    label="Estado"
                                    allLabel="Todos"
                                    options={options.commercial_statuses}
                                    value={filters.commercial}
                                    onChange={(value) =>
                                        apply({ commercial: value })
                                    }
                                />
                                <FilterSelect
                                    name="publication"
                                    label="Publicación"
                                    allLabel="Todas"
                                    options={options.publication_statuses}
                                    value={filters.publication}
                                    onChange={(value) =>
                                        apply({ publication: value })
                                    }
                                />
                            </div>
                            {applied.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[13px] font-medium text-muted-foreground">
                                        Filtros aplicados
                                    </span>
                                    {applied.map((item) => (
                                        <span
                                            key={item.key}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft py-[5px] pr-2 pl-3 text-[13px] font-semibold text-primary"
                                        >
                                            {item.label}
                                            <button
                                                type="button"
                                                aria-label={`Quitar filtro ${item.label}`}
                                                onClick={() => {
                                                    if (item.key === 'q') {
                                                        setSearch('');
                                                    }

                                                    apply({
                                                        [item.key]: undefined,
                                                    });
                                                }}
                                                className="grid size-5 place-items-center rounded-full hover:bg-surface"
                                            >
                                                <X className="size-[13px]" />
                                            </button>
                                        </span>
                                    ))}
                                    <Link
                                        href={clearHref}
                                        onClick={() => setSearch('')}
                                        className="ml-1 text-[13px] font-semibold text-primary hover:text-primary-hover"
                                    >
                                        Limpiar filtros
                                    </Link>
                                </div>
                            )}
                        </div>

                        {properties.data.length === 0 ? (
                            <EmptyState
                                icon={<SearchX />}
                                title="No hay propiedades con estos filtros"
                                description="Prueba quitando algún filtro o buscando por código (PROP-00028)."
                                action={
                                    <Button variant="secondary" asChild>
                                        <Link
                                            href={clearHref}
                                            onClick={() => setSearch('')}
                                        >
                                            Limpiar filtros
                                        </Link>
                                    </Button>
                                }
                            />
                        ) : view === 'grid' ? (
                            <>
                                <CardsView properties={properties.data} />
                                <div className="th-card overflow-hidden">
                                    <PaginationLinks
                                        paginator={properties}
                                        className="border-t-0"
                                    />
                                </div>
                            </>
                        ) : (
                            <section className="th-card overflow-hidden">
                                <TableView properties={properties.data} />
                                <PaginationLinks paginator={properties} />
                            </section>
                        )}
                    </>
                )}
            </div>
        </>
    );
}

PropertiesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Propiedades', href: PropertyController.index() },
    ],
};
