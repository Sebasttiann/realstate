import { Head, Link, router } from '@inertiajs/react';
import {
    Building2,
    Ellipsis,
    IdCard,
    Info,
    Search,
    SearchX,
    UserCheck,
    UserPlus,
    UserX,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import PaginationLinks from '@/components/pagination-links';
import StatusBadge from '@/components/status-badge';
import AvatarInitials from '@/components/th/avatar-initials';
import { ChipLink, Segmented } from '@/components/th/chip';
import ConfirmDialog from '@/components/th/confirm-dialog';
import EmptyState from '@/components/th/empty-state';
import PageHeader from '@/components/th/page-header';
import ThBadge from '@/components/th/th-badge';
import { WhatsAppDot, WhatsAppIcon } from '@/components/th/whatsapp';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cleanQuery, visitWithFilters } from '@/lib/query';
import { cn } from '@/lib/utils';
import { formatPhone, whatsappUrl } from '@/lib/whatsapp';
import { dashboard } from '@/routes';
import type { ContactOptions, ContactRow, Paginated } from '@/types/models';

type Filters = { q?: string; type?: string; status?: string };

type Row = ContactRow & { properties_count?: number | null };

type Props = {
    contacts: Paginated<Row>;
    filters: Filters;
    counts: Record<string, number>;
    inactive: number;
    options: ContactOptions;
};

function RowActions({
    contact,
    onDeactivate,
}: {
    contact: Row;
    onDeactivate: (contact: Row) => void;
}) {
    const url = whatsappUrl(contact.phone);
    const active = contact.status === 'active';

    const activate = () =>
        router.patch(
            ContactController.toggle.url(contact.id),
            {},
            { preserveScroll: true, preserveState: true },
        );

    return (
        <div className="flex items-center justify-end gap-1.5">
            <Button variant="secondary" size="sm" asChild>
                <Link href={ContactController.edit.url(contact.id)}>
                    Editar
                </Link>
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label={`Acciones de ${contact.name}`}
                    className="grid size-8 place-items-center rounded-full outline-none hover:bg-surface-2 data-[state=open]:bg-surface-2"
                >
                    <Ellipsis className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[236px]">
                    {url && (
                        <DropdownMenuItem asChild>
                            <a href={url} target="_blank" rel="noreferrer">
                                <WhatsAppIcon /> Escribir por WhatsApp
                            </a>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                        <Link href={ContactController.edit.url(contact.id)}>
                            <IdCard /> Ver ficha
                        </Link>
                    </DropdownMenuItem>
                    {contact.type === 'owner' && (
                        <DropdownMenuItem asChild>
                            <Link
                                href={`${ContactController.edit.url(contact.id)}#relacionados`}
                            >
                                <Building2 /> Ver propiedades (
                                {contact.properties_count ?? 0})
                            </Link>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    {active ? (
                        <DropdownMenuItem
                            onSelect={() => onDeactivate(contact)}
                            className="font-semibold text-error focus:text-error [&_svg]:!text-error"
                        >
                            <UserX /> Desactivar contacto
                        </DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem onSelect={activate}>
                            <UserCheck /> Activar contacto
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}

export default function ContactsIndex({
    contacts,
    filters,
    counts,
    inactive,
    options,
}: Props) {
    const [search, setSearch] = useState(filters.q ?? '');
    const [toDeactivate, setToDeactivate] = useState<Row | null>(null);
    const baseUrl = ContactController.index.url();

    const tabHref = (type?: string) =>
        ContactController.index.url({
            query: cleanQuery({ ...filters, type }),
        });
    const statusHref = (status?: string) =>
        ContactController.index.url({
            query: cleanQuery({ ...filters, status }),
        });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        visitWithFilters(baseUrl, { ...filters, q: search });
    };

    const deactivate = () => {
        if (!toDeactivate) {
            return;
        }

        router.patch(
            ContactController.toggle.url(toDeactivate.id),
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setToDeactivate(null),
            },
        );
    };

    const columns =
        'grid-cols-[minmax(0,1.5fr)_112px_170px_minmax(0,1.2fr)_150px_92px_136px]';

    return (
        <>
            <Head title="Directorio" />
            <div className="flex flex-col gap-4">
                <PageHeader
                    title="Directorio"
                    count={`${counts.all} contactos`}
                    subtitle={`Clientes, leads, propietarios, brokers y proveedores · ${inactive} ${inactive === 1 ? 'inactivo' : 'inactivos'}`}
                    actions={
                        <Button asChild>
                            <Link
                                href={ContactController.create.url({
                                    query: cleanQuery({ type: filters.type }),
                                })}
                            >
                                <UserPlus /> Nuevo contacto
                            </Link>
                        </Button>
                    }
                />

                <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
                    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 xl:mx-0 xl:flex-wrap xl:overflow-visible xl:px-0 xl:pb-0">
                        <ChipLink
                            href={tabHref(undefined)}
                            active={!filters.type}
                            count={counts.all}
                        >
                            Todos
                        </ChipLink>
                        {options.types.map((type) => (
                            <ChipLink
                                key={type.value}
                                href={tabHref(type.value)}
                                active={filters.type === type.value}
                                count={counts[type.value] ?? 0}
                            >
                                {type.label}
                            </ChipLink>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center xl:ml-auto">
                        <form
                            onSubmit={submit}
                            className="flex h-10 items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3.5 text-muted-foreground focus-within:border-primary focus-within:shadow-[var(--th-focus-ring)] sm:w-[340px]"
                        >
                            <Search className="size-4 flex-none" />
                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Nombre, empresa, correo, teléfono o documento"
                                aria-label="Buscar contactos"
                                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                            />
                        </form>
                        <Segmented
                            size="sm"
                            value={filters.status ?? ''}
                            options={[
                                {
                                    value: '',
                                    label: 'Todos',
                                    href: statusHref(undefined),
                                },
                                {
                                    value: 'active',
                                    label: 'Activos',
                                    href: statusHref('active'),
                                },
                                {
                                    value: 'inactive',
                                    label: 'Inactivos',
                                    href: statusHref('inactive'),
                                },
                            ]}
                        />
                    </div>
                </div>

                {contacts.data.length === 0 ? (
                    <EmptyState
                        icon={<SearchX />}
                        title="No hay contactos con estos filtros"
                        description="Prueba con otro tipo o busca por nombre, correo, teléfono o documento."
                        action={
                            <Button asChild>
                                <Link href={ContactController.create()}>
                                    <UserPlus /> Nuevo contacto
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <section className="th-card flex flex-col overflow-hidden">
                        <div className="overflow-x-auto">
                            <div className="min-w-[1000px]">
                                <div
                                    className={cn(
                                        'th-label grid gap-3.5 border-b border-border bg-page px-5 py-2.5',
                                        columns,
                                    )}
                                >
                                    <span>Nombre</span>
                                    <span>Tipo</span>
                                    <span>Teléfono</span>
                                    <span>Correo</span>
                                    <span>Responsable</span>
                                    <span>Estado</span>
                                    <span className="text-right">Acciones</span>
                                </div>
                                {contacts.data.map((contact) => {
                                    const dimmed =
                                        contact.status === 'inactive';
                                    const subtitle = [
                                        contact.company_name,
                                        contact.specialty,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ');

                                    return (
                                        <div
                                            key={contact.id}
                                            className={cn(
                                                'th-row grid items-center gap-3.5 border-b border-border px-5 py-2.5 text-[13px] last:border-b-0',
                                                columns,
                                            )}
                                        >
                                            <Link
                                                href={ContactController.edit.url(
                                                    contact.id,
                                                )}
                                                className={cn(
                                                    'flex min-w-0 items-center gap-3',
                                                    dimmed && 'opacity-55',
                                                )}
                                            >
                                                <AvatarInitials
                                                    name={contact.name}
                                                />
                                                <span className="min-w-0">
                                                    <span className="block truncate text-sm font-semibold hover:text-primary">
                                                        {contact.name}
                                                    </span>
                                                    {subtitle && (
                                                        <span className="block truncate text-xs text-muted-foreground">
                                                            {subtitle}
                                                        </span>
                                                    )}
                                                </span>
                                            </Link>
                                            <div>
                                                <StatusBadge
                                                    status={contact.type}
                                                    label={contact.type_label}
                                                />
                                            </div>
                                            <div className="flex items-center gap-2 whitespace-nowrap">
                                                <WhatsAppDot
                                                    phone={contact.phone}
                                                    size="sm"
                                                />
                                                {formatPhone(contact.phone)}
                                            </div>
                                            <div className="truncate text-muted-foreground">
                                                {contact.email ?? '—'}
                                            </div>
                                            <div className="min-w-0">
                                                {contact.assignee ? (
                                                    <span className="flex min-w-0 items-center gap-2">
                                                        <AvatarInitials
                                                            name={
                                                                contact.assignee
                                                            }
                                                            size="sm"
                                                        />
                                                        <span className="truncate">
                                                            {contact.assignee}
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <ThBadge tone="warning">
                                                        Sin asignar
                                                    </ThBadge>
                                                )}
                                            </div>
                                            <div>
                                                <StatusBadge
                                                    status={
                                                        contact.status ===
                                                        'active'
                                                            ? 'active'
                                                            : 'inactive'
                                                    }
                                                    label={contact.status_label}
                                                />
                                            </div>
                                            <RowActions
                                                contact={contact}
                                                onDeactivate={setToDeactivate}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <PaginationLinks paginator={contacts} />
                    </section>
                )}
            </div>

            <ConfirmDialog
                open={toDeactivate !== null}
                onOpenChange={(open) => !open && setToDeactivate(null)}
                icon={<UserX />}
                title={`¿Desactivar a ${toDeactivate?.name ?? ''}?`}
                description="Dejará de aparecer en los buscadores de propiedades y consultas. Su historial se conserva y puedes volver a activarlo cuando quieras."
                note={
                    toDeactivate?.type === 'owner' &&
                    (toDeactivate.properties_count ?? 0) > 0 ? (
                        <>
                            <Info className="size-4 flex-none text-info" />
                            <span>
                                Tiene {toDeactivate.properties_count}{' '}
                                {toDeactivate.properties_count === 1
                                    ? 'propiedad asociada'
                                    : 'propiedades asociadas'}
                                . Seguirán visibles.
                            </span>
                        </>
                    ) : undefined
                }
                confirmLabel="Desactivar"
                confirmIcon={<UserX />}
                onConfirm={deactivate}
            />
        </>
    );
}

ContactsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Directorio', href: ContactController.index() },
    ],
};
