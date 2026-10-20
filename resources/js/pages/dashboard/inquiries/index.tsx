import { Head, Link, router } from '@inertiajs/react';
import {
    Columns3,
    Ellipsis,
    ExternalLink,
    Eye,
    Globe,
    List,
    MessageSquare,
    Search,
    SearchX,
} from 'lucide-react';
import { useState } from 'react';
import type { DragEvent, FormEvent } from 'react';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import PaginationLinks from '@/components/pagination-links';
import StatusBadge, { toneFor } from '@/components/status-badge';
import AvatarInitials from '@/components/th/avatar-initials';
import { ChipLink, Segmented } from '@/components/th/chip';
import EmptyState from '@/components/th/empty-state';
import PageHeader from '@/components/th/page-header';
import ThBadge from '@/components/th/th-badge';
import { WhatsAppDot, WhatsAppIcon } from '@/components/th/whatsapp';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDate, formatTime, timeAgo } from '@/lib/format';
import { cleanQuery, visitWithFilters } from '@/lib/query';
import { cn } from '@/lib/utils';
import { formatPhone, whatsappUrl } from '@/lib/whatsapp';
import { dashboard } from '@/routes';
import type { InquiryRow, Option, Paginated } from '@/types/models';

type Filters = {
    q?: string;
    status?: string;
    property?: string;
    view?: string;
};

type KanbanColumn = {
    status: string;
    label: string;
    total: number;
    items: InquiryRow[];
};

type Props = {
    inquiries: Paginated<InquiryRow> | null;
    kanban: KanbanColumn[] | null;
    filters: Filters;
    statuses: Option[];
    counts: Record<string, number>;
    summary: { total: number; new: number; unassigned: number };
};

function waMessage(inquiry: InquiryRow): string {
    return `Hola ${inquiry.name.split(' ')[0]}, te escribimos de TuHogar. por tu consulta sobre «${inquiry.property_title}» (${inquiry.property_code}).`;
}

function Responsible({ name }: { name: string | null }) {
    if (!name) {
        return <ThBadge tone="warning">Sin asignar</ThBadge>;
    }

    return (
        <span className="flex min-w-0 items-center gap-2">
            <AvatarInitials name={name} size="sm" />
            <span className="truncate">{name}</span>
        </span>
    );
}

function RowMenu({ inquiry }: { inquiry: InquiryRow }) {
    const url = whatsappUrl(inquiry.phone, waMessage(inquiry));

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Acciones de la consulta ${inquiry.number}`}
                className="grid size-7 place-items-center rounded-full text-muted-foreground outline-none hover:bg-surface-2 data-[state=open]:bg-surface-2"
            >
                <Ellipsis className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                    <Link href={InquiryController.show.url(inquiry.id)}>
                        <Eye /> Ver detalle
                    </Link>
                </DropdownMenuItem>
                {url && (
                    <DropdownMenuItem asChild>
                        <a href={url} target="_blank" rel="noreferrer">
                            <WhatsAppIcon /> Escribir por WhatsApp
                        </a>
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                    <a href={`mailto:${inquiry.email}`}>
                        <ExternalLink /> Enviar correo
                    </a>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function TableView({ inquiries }: { inquiries: Paginated<InquiryRow> }) {
    const columns =
        'grid-cols-[10px_minmax(0,1.15fr)_150px_minmax(0,1fr)_minmax(0,1.35fr)_96px_120px_150px_28px]';

    return (
        <section className="th-card flex flex-col overflow-hidden">
            <div className="overflow-x-auto">
                <div className="min-w-[1080px]">
                    <div
                        className={cn(
                            'th-label grid gap-3 border-b border-border bg-page px-5 py-2.5',
                            columns,
                        )}
                    >
                        <span />
                        <span>Cliente</span>
                        <span>Teléfono</span>
                        <span>Email</span>
                        <span>Propiedad</span>
                        <span>Fecha</span>
                        <span>Estado</span>
                        <span>Responsable</span>
                        <span />
                    </div>
                    {inquiries.data.map((inquiry) => {
                        const unread = inquiry.status === 'new';

                        return (
                            <div
                                key={inquiry.id}
                                className={cn(
                                    'th-row grid items-center gap-3 border-b border-border px-5 py-2.5 text-[13px] last:border-b-0',
                                    columns,
                                    unread
                                        ? 'bg-[color-mix(in_srgb,var(--th-info-bg)_55%,var(--th-surface))]'
                                        : '',
                                )}
                            >
                                <span
                                    className={cn(
                                        'size-2 rounded-full',
                                        unread ? 'bg-info' : 'bg-transparent',
                                    )}
                                />
                                <Link
                                    href={InquiryController.show.url(
                                        inquiry.id,
                                    )}
                                    className="min-w-0"
                                >
                                    <span
                                        className={cn(
                                            'block truncate text-sm hover:text-primary',
                                            unread
                                                ? 'font-bold'
                                                : 'font-semibold',
                                        )}
                                    >
                                        {inquiry.name}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        #{inquiry.number}
                                    </span>
                                </Link>
                                <div className="flex items-center gap-2 whitespace-nowrap">
                                    <WhatsAppDot
                                        phone={inquiry.phone}
                                        message={waMessage(inquiry)}
                                        size="sm"
                                    />
                                    {formatPhone(inquiry.phone)}
                                </div>
                                <div className="truncate text-muted-foreground">
                                    {inquiry.email}
                                </div>
                                <div className="min-w-0">
                                    <div className="truncate font-semibold">
                                        {inquiry.property_title}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {inquiry.property_code}
                                    </div>
                                </div>
                                <div className="whitespace-nowrap">
                                    <div>{formatDate(inquiry.created_at)}</div>
                                    <div className="text-xs text-muted-foreground">
                                        {formatTime(inquiry.created_at)}
                                    </div>
                                </div>
                                <div>
                                    <StatusBadge
                                        status={inquiry.status}
                                        label={inquiry.status_label}
                                    />
                                </div>
                                <div className="min-w-0">
                                    <Responsible name={inquiry.assignee} />
                                </div>
                                <RowMenu inquiry={inquiry} />
                            </div>
                        );
                    })}
                </div>
            </div>
            <PaginationLinks paginator={inquiries} />
        </section>
    );
}

/** Tablero por estado. Arrastrar una tarjeta a otra columna cambia su estado. */
function KanbanView({ columns }: { columns: KanbanColumn[] }) {
    const [dragging, setDragging] = useState<InquiryRow | null>(null);
    const [over, setOver] = useState<string | null>(null);

    const drop = (event: DragEvent, status: string) => {
        event.preventDefault();
        setOver(null);

        if (!dragging || dragging.status === status) {
            setDragging(null);

            return;
        }

        router.patch(
            InquiryController.update.url(dragging.id),
            { status },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setDragging(null),
            },
        );
    };

    return (
        <div className="-mx-4 flex snap-x gap-3.5 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {columns.map((column) => {
                const isTarget =
                    over === column.status &&
                    dragging !== null &&
                    dragging.status !== column.status;

                return (
                    <div
                        key={column.status}
                        onDragOver={(event) => {
                            event.preventDefault();
                            setOver(column.status);
                        }}
                        onDragLeave={() => setOver(null)}
                        onDrop={(event) => drop(event, column.status)}
                        data-test={`kanban-${column.status}`}
                        className="flex w-[280px] flex-none snap-start flex-col gap-2.5 rounded-[20px] bg-surface-2 p-3 lg:w-auto"
                    >
                        <div className="flex items-center gap-2 px-1 pt-0.5 pb-1">
                            <ThBadge tone={toneFor(column.status)}>
                                {column.label}
                            </ThBadge>
                            <span className="text-[13px] font-semibold text-muted-foreground">
                                {column.total}
                            </span>
                        </div>

                        {isTarget && (
                            <div className="grid h-[104px] place-items-center rounded-2xl border-[1.5px] border-dashed border-primary bg-primary-soft text-[13px] font-semibold text-primary">
                                Soltar aquí
                            </div>
                        )}

                        {column.items.length === 0 && !isTarget && (
                            <p className="m-0 rounded-2xl border border-dashed border-border px-3 py-6 text-center text-[13px] text-muted-foreground">
                                Sin consultas
                            </p>
                        )}

                        {column.items.map((inquiry) => (
                            <Link
                                key={inquiry.id}
                                href={InquiryController.show.url(inquiry.id)}
                                draggable
                                onDragStart={(event) => {
                                    event.dataTransfer.effectAllowed = 'move';
                                    setDragging(inquiry);
                                }}
                                onDragEnd={() => {
                                    setDragging(null);
                                    setOver(null);
                                }}
                                className={cn(
                                    'th-lift flex cursor-grab flex-col gap-2 rounded-2xl border border-border bg-surface px-3.5 py-3 transition-opacity active:cursor-grabbing',
                                    dragging?.id === inquiry.id &&
                                        'rotate-[-1.5deg] opacity-80 shadow-[var(--th-shadow-md)]',
                                )}
                            >
                                <div className="flex items-center gap-2">
                                    <span
                                        className={cn(
                                            'size-2 flex-none rounded-full',
                                            inquiry.status === 'new'
                                                ? 'bg-info'
                                                : 'bg-transparent',
                                        )}
                                    />
                                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                                        {inquiry.name}
                                    </span>
                                    <span className="text-xs font-medium text-muted-foreground">
                                        #{inquiry.number}
                                    </span>
                                </div>
                                <div className="truncate text-[13px] text-muted-foreground">
                                    {inquiry.property_title} ·{' '}
                                    {inquiry.property_code}
                                </div>
                                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                    <Globe className="size-3.5" />
                                    <span className="flex-1">
                                        {timeAgo(inquiry.created_at)}
                                    </span>
                                    <Responsible name={inquiry.assignee} />
                                </div>
                            </Link>
                        ))}

                        {column.total > column.items.length && (
                            <Link
                                href={InquiryController.index.url({
                                    query: { status: column.status },
                                })}
                                className="px-1 text-[13px] font-semibold text-primary"
                            >
                                Ver las {column.total} en la tabla
                            </Link>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export default function InquiriesIndex({
    inquiries,
    kanban,
    filters,
    statuses,
    counts,
    summary,
}: Props) {
    const [search, setSearch] = useState(filters.q ?? '');
    const [property, setProperty] = useState(filters.property ?? '');
    const isKanban = filters.view === 'kanban';
    const baseUrl = InquiryController.index.url();

    const submit = (event: FormEvent) => {
        event.preventDefault();
        visitWithFilters(baseUrl, { ...filters, q: search, property });
    };

    const tabHref = (status?: string) =>
        InquiryController.index.url({
            query: cleanQuery({ ...filters, status }),
        });

    const viewHref = (view?: string) =>
        InquiryController.index.url({
            query: cleanQuery({
                ...filters,
                view,
                status: view === 'kanban' ? undefined : filters.status,
            }),
        });

    const plural: Record<string, string> = {
        new: 'Nuevas',
        contacted: 'Contactado',
        in_progress: 'En seguimiento',
        closed: 'Cerradas',
        discarded: 'Descartadas',
    };

    return (
        <>
            <Head title="Consultas" />
            <div className="flex flex-col gap-4">
                <PageHeader
                    title="Consultas"
                    count={`${summary.total} consultas`}
                    subtitle={`${summary.new} nuevas sin atender · ${summary.unassigned} sin responsable`}
                    actions={
                        <Segmented
                            size="sm"
                            value={isKanban ? 'kanban' : 'table'}
                            options={[
                                {
                                    value: 'table',
                                    href: viewHref(undefined),
                                    label: (
                                        <>
                                            <List className="size-[15px]" />
                                            Tabla
                                        </>
                                    ),
                                },
                                {
                                    value: 'kanban',
                                    href: viewHref('kanban'),
                                    label: (
                                        <>
                                            <Columns3 className="size-[15px]" />
                                            Kanban
                                        </>
                                    ),
                                },
                            ]}
                        />
                    }
                />

                <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
                    {!isKanban && (
                        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 xl:mx-0 xl:flex-wrap xl:overflow-visible xl:px-0 xl:pb-0">
                            <ChipLink
                                href={tabHref(undefined)}
                                active={!filters.status}
                                count={counts.all}
                            >
                                Todas
                            </ChipLink>
                            {statuses.map((status) => (
                                <ChipLink
                                    key={status.value}
                                    href={tabHref(status.value)}
                                    active={filters.status === status.value}
                                    count={counts[status.value] ?? 0}
                                >
                                    {plural[status.value] ?? status.label}
                                </ChipLink>
                            ))}
                        </div>
                    )}
                    <form
                        onSubmit={submit}
                        className="flex flex-col gap-2 sm:flex-row xl:ml-auto"
                    >
                        <label className="flex h-10 items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3.5 text-muted-foreground focus-within:border-primary focus-within:shadow-[var(--th-focus-ring)] sm:w-[260px]">
                            <Search className="size-4 flex-none" />
                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Cliente, correo o teléfono"
                                aria-label="Buscar consultas"
                                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                            />
                        </label>
                        <label className="flex h-10 items-center gap-2 rounded-full border border-border bg-surface pr-3 pl-4 text-sm focus-within:border-primary sm:w-[230px]">
                            <span className="text-muted-foreground">
                                Propiedad
                            </span>
                            <input
                                value={property}
                                onChange={(event) =>
                                    setProperty(event.target.value)
                                }
                                placeholder="Título o código"
                                aria-label="Filtrar por propiedad"
                                className="min-w-0 flex-1 bg-transparent font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground"
                            />
                        </label>
                        <button type="submit" className="sr-only">
                            Buscar
                        </button>
                    </form>
                </div>

                {isKanban && kanban ? (
                    <>
                        <p className="m-0 flex items-center gap-2 text-[13px] text-muted-foreground">
                            <MessageSquare className="size-4" />
                            Arrastra una tarjeta a otra columna para cambiar su
                            estado. Las descartadas solo aparecen en la tabla.
                        </p>
                        <KanbanView columns={kanban} />
                    </>
                ) : inquiries && inquiries.data.length > 0 ? (
                    <TableView inquiries={inquiries} />
                ) : (
                    <EmptyState
                        icon={<SearchX />}
                        title="No hay consultas con estos filtros"
                        description="Prueba con otro estado o busca por el nombre, correo o teléfono del cliente."
                    />
                )}
            </div>
        </>
    );
}

InquiriesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Consultas', href: InquiryController.index() },
    ],
};
