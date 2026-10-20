import { Form, Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Globe,
    Mail,
    MessageSquareText,
    Phone,
    UserPlus,
} from 'lucide-react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import InquiryContactController from '@/actions/App/Http/Controllers/Dashboard/InquiryContactController';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import InquiryNoteController from '@/actions/App/Http/Controllers/Dashboard/InquiryNoteController';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import StatusBadge from '@/components/status-badge';
import AvatarInitials from '@/components/th/avatar-initials';
import { Isotipo } from '@/components/th/brand-logo';
import PageHeader from '@/components/th/page-header';
import { WhatsAppIcon } from '@/components/th/whatsapp';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatArea, formatDateTime, formatPrice, timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { formatPhone, whatsappUrl } from '@/lib/whatsapp';
import { dashboard } from '@/routes';
import type { InquiryDetail, Option } from '@/types/models';

type Props = {
    inquiry: InquiryDetail;
    statuses: Option[];
    staff: { id: number; name: string }[];
    previousId: number | null;
    nextId: number | null;
};

const selectTrigger =
    'flex h-11 w-full items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3 text-left text-sm outline-none transition-colors hover:bg-surface-2 data-[state=open]:border-primary data-[state=open]:shadow-[var(--th-focus-ring)]';

export default function InquiryShow({
    inquiry,
    statuses,
    staff,
    previousId,
    nextId,
}: Props) {
    const update = (data: {
        status?: string;
        assigned_to?: number | string;
    }) => {
        router.patch(InquiryController.update.url(inquiry.id), data, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const addToDirectory = () => {
        router.post(
            InquiryContactController.store.url(inquiry.id),
            {},
            { preserveScroll: true },
        );
    };

    const firstName = inquiry.name.split(' ')[0];
    const replyUrl = whatsappUrl(
        inquiry.phone,
        `Hola ${firstName}, te escribimos de TuHogar. por tu consulta sobre «${inquiry.property.title}» (${inquiry.property.code}). `,
    );
    const linkedContact =
        inquiry.contact && !inquiry.contact.is_deleted ? inquiry.contact : null;
    const property = inquiry.property;

    return (
        <>
            <Head title={`Consulta #${inquiry.number}`} />
            <div className="flex flex-col gap-[18px]">
                <PageHeader
                    title={`Consulta #${inquiry.number}`}
                    badges={
                        <StatusBadge
                            status={inquiry.status}
                            label={inquiry.status_label}
                        />
                    }
                    subtitle={`Recibida el ${formatDateTime(inquiry.created_at)} desde el portal web · ${
                        inquiry.assignee
                            ? `Asignada a ${inquiry.assignee}`
                            : 'Sin responsable'
                    }`}
                    actions={
                        <>
                            {previousId ? (
                                <Button variant="secondary" size="icon" asChild>
                                    <Link
                                        href={InquiryController.show.url(
                                            previousId,
                                        )}
                                        aria-label="Consulta anterior"
                                    >
                                        <ChevronLeft />
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    disabled
                                    aria-label="Consulta anterior"
                                >
                                    <ChevronLeft />
                                </Button>
                            )}
                            {nextId ? (
                                <Button variant="secondary" size="icon" asChild>
                                    <Link
                                        href={InquiryController.show.url(
                                            nextId,
                                        )}
                                        aria-label="Consulta siguiente"
                                    >
                                        <ChevronRight />
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    disabled
                                    aria-label="Consulta siguiente"
                                >
                                    <ChevronRight />
                                </Button>
                            )}
                        </>
                    }
                />

                <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_352px]">
                    <div className="flex flex-col gap-5">
                        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                            <section className="th-card flex flex-col gap-3.5 p-[22px]">
                                <div className="flex items-center gap-3">
                                    <AvatarInitials
                                        name={inquiry.name}
                                        className="size-[46px] text-[17px]"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="font-display text-[17px] font-bold">
                                            {inquiry.name}
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                            {linkedContact ? (
                                                <>
                                                    <StatusBadge
                                                        status={
                                                            linkedContact.type
                                                        }
                                                        label={
                                                            linkedContact.type_label
                                                        }
                                                    />
                                                    <Link
                                                        href={ContactController.edit.url(
                                                            linkedContact.id,
                                                        )}
                                                        className="flex items-center gap-1 text-[13px] font-semibold text-primary"
                                                    >
                                                        Ver en Directorio
                                                        <ArrowUpRight className="size-[13px]" />
                                                    </Link>
                                                </>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={addToDirectory}
                                                    data-test="add-to-directory"
                                                    className="flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:text-primary-hover"
                                                >
                                                    <UserPlus className="size-[14px]" />
                                                    Agregar al directorio como
                                                    lead
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 text-sm">
                                    <a
                                        href={`tel:${inquiry.phone}`}
                                        className="flex items-center gap-2.5 hover:text-primary"
                                    >
                                        <Phone className="size-[15px] text-muted-foreground" />
                                        {formatPhone(inquiry.phone)}
                                    </a>
                                    <a
                                        href={`mailto:${inquiry.email}`}
                                        className="flex items-center gap-2.5 break-all hover:text-primary"
                                    >
                                        <Mail className="size-[15px] flex-none text-muted-foreground" />
                                        {inquiry.email}
                                    </a>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="self-start rounded-[16px_16px_16px_4px] bg-surface-2 px-3.5 py-2.5 text-sm leading-relaxed text-pretty whitespace-pre-line">
                                        {inquiry.message}
                                    </div>
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                        <Globe className="size-3" />
                                        Recibida el{' '}
                                        {formatDateTime(inquiry.created_at)}
                                        {inquiry.ip_address
                                            ? ` · IP ${inquiry.ip_address}`
                                            : ''}
                                    </span>
                                </div>
                            </section>

                            <section className="th-card flex flex-col gap-3.5 p-[22px]">
                                <span className="th-label">
                                    Propiedad consultada
                                </span>
                                <div className="flex gap-3.5">
                                    <div className="th-zoom relative h-[90px] w-[120px] flex-none overflow-hidden rounded-[14px] bg-surface-2">
                                        {property.cover_url ? (
                                            <img
                                                src={property.cover_url}
                                                alt=""
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            <div className="grid size-full place-items-center">
                                                <Isotipo className="size-7 opacity-40" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex min-w-0 flex-col gap-1">
                                        <div className="font-display text-[15px] leading-snug font-bold">
                                            {property.title}
                                        </div>
                                        <div className="text-[13px] text-muted-foreground">
                                            {[
                                                property.code,
                                                property.bedrooms !== null
                                                    ? `${property.bedrooms} dorm.`
                                                    : null,
                                                formatArea(property.area),
                                            ]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </div>
                                        <div className="mt-0.5">
                                            {property.is_deleted ? (
                                                <StatusBadge
                                                    status="discarded"
                                                    label="Eliminada"
                                                />
                                            ) : (
                                                <StatusBadge
                                                    status={
                                                        property.commercial_status
                                                    }
                                                    label={
                                                        property.commercial_label
                                                    }
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-end gap-2.5 border-t border-border pt-3">
                                    <div className="flex-1 font-display text-xl font-bold tabular-nums">
                                        {formatPrice(
                                            property.currency_symbol,
                                            property.price,
                                        )}
                                        {property.operation_type === 'rent' && (
                                            <span className="font-sans text-xs font-medium text-muted-foreground">
                                                /mes
                                            </span>
                                        )}
                                    </div>
                                    {!property.is_deleted && (
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={PropertyController.show.url(
                                                    property.id,
                                                )}
                                            >
                                                Ver propiedad <ArrowRight />
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </section>
                        </div>

                        <section className="th-card flex flex-col gap-4 px-6 pt-[22px] pb-2">
                            <h2 className="m-0 text-[17px] font-bold">
                                Actividad
                            </h2>
                            <ol className="m-0 flex list-none flex-col p-0">
                                {/* Más reciente arriba: las notas ya vienen ordenadas así. */}
                                {inquiry.notes
                                    .map((note) => ({
                                        key: `note-${note.id}`,
                                        icon: (
                                            <MessageSquareText className="size-[15px]" />
                                        ),
                                        who: note.author,
                                        what: 'agregó una nota',
                                        note: note.note,
                                        when: note.created_at,
                                    }))
                                    .concat([
                                        {
                                            key: 'received',
                                            icon: (
                                                <Globe className="size-[15px]" />
                                            ),
                                            who: inquiry.name,
                                            what: 'envió la consulta desde el portal web',
                                            note: '',
                                            when: inquiry.created_at,
                                        },
                                    ])
                                    .map((event, index, all) => (
                                        <li
                                            key={event.key}
                                            className="flex gap-3.5"
                                        >
                                            <div className="flex flex-col items-center">
                                                <span className="grid size-8 flex-none place-items-center rounded-full bg-surface-2 text-foreground">
                                                    {event.icon}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'min-h-3.5 w-px flex-1',
                                                        index < all.length - 1
                                                            ? 'bg-border'
                                                            : 'bg-transparent',
                                                    )}
                                                />
                                            </div>
                                            <div className="flex-1 pt-[5px] pb-4">
                                                <div className="text-sm leading-relaxed">
                                                    <span className="font-semibold">
                                                        {event.who}
                                                    </span>{' '}
                                                    {event.what}
                                                </div>
                                                {event.note && (
                                                    <div className="mt-1.5 rounded-[12px] border border-border bg-page px-3 py-2.5 text-sm leading-relaxed whitespace-pre-line">
                                                        {event.note}
                                                    </div>
                                                )}
                                                <div className="mt-0.5 text-xs font-medium text-muted-foreground">
                                                    {timeAgo(event.when)} ·{' '}
                                                    {formatDateTime(event.when)}
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                            </ol>
                        </section>
                    </div>

                    <aside className="flex flex-col gap-4 xl:sticky xl:top-0">
                        <section className="th-card flex flex-col gap-4 p-5">
                            <div className="flex flex-col gap-2">
                                <span className="th-label">Estado</span>
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        className={selectTrigger}
                                        data-test="status-trigger"
                                    >
                                        <span className="flex-1">
                                            <StatusBadge
                                                status={inquiry.status}
                                                label={inquiry.status_label}
                                            />
                                        </span>
                                        <ChevronDown className="size-4 text-muted-foreground" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="start"
                                        className="w-[var(--radix-dropdown-menu-trigger-width)]"
                                    >
                                        {statuses.map((status) => (
                                            <DropdownMenuItem
                                                key={status.value}
                                                onSelect={() =>
                                                    update({
                                                        status: status.value,
                                                    })
                                                }
                                                className={cn(
                                                    status.value ===
                                                        inquiry.status &&
                                                        'bg-surface-2',
                                                )}
                                            >
                                                <span className="flex-1">
                                                    <StatusBadge
                                                        status={status.value}
                                                        label={status.label}
                                                    />
                                                </span>
                                                {status.value ===
                                                    inquiry.status && (
                                                    <Check className="!text-primary" />
                                                )}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            <div className="flex flex-col gap-2">
                                <span className="th-label">Responsable</span>
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        className={selectTrigger}
                                    >
                                        {inquiry.assignee ? (
                                            <>
                                                <AvatarInitials
                                                    name={inquiry.assignee}
                                                    size="sm"
                                                />
                                                <span className="flex-1">
                                                    {inquiry.assignee}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="flex-1 text-muted-foreground">
                                                Sin asignar
                                            </span>
                                        )}
                                        <ChevronDown className="size-4 text-muted-foreground" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="start"
                                        className="w-[var(--radix-dropdown-menu-trigger-width)]"
                                    >
                                        {staff.map((member) => (
                                            <DropdownMenuItem
                                                key={member.id}
                                                onSelect={() =>
                                                    update({
                                                        assigned_to: member.id,
                                                    })
                                                }
                                            >
                                                <AvatarInitials
                                                    name={member.name}
                                                    size="xs"
                                                />
                                                <span className="flex-1">
                                                    {member.name}
                                                </span>
                                                {member.id ===
                                                    inquiry.assigned_to && (
                                                    <Check className="!text-primary" />
                                                )}
                                            </DropdownMenuItem>
                                        ))}
                                        {inquiry.assigned_to && (
                                            <>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        update({
                                                            assigned_to: '',
                                                        })
                                                    }
                                                >
                                                    Quitar responsable
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            {replyUrl && (
                                <a
                                    href={replyUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-whatsapp text-base font-bold text-whatsapp-fg transition-colors hover:bg-[color-mix(in_srgb,#25D366_88%,black)]"
                                >
                                    <WhatsAppIcon className="size-5" />
                                    Responder por WhatsApp
                                </a>
                            )}
                        </section>

                        <section className="th-card flex flex-col gap-3.5 p-5">
                            <div className="flex items-center">
                                <h2 className="m-0 flex-1 text-[17px] font-bold">
                                    Notas internas
                                </h2>
                                <span className="text-xs font-medium text-muted-foreground">
                                    Solo para el equipo
                                </span>
                            </div>
                            <Form
                                {...InquiryNoteController.store.form(
                                    inquiry.id,
                                )}
                                resetOnSuccess
                                options={{ preserveScroll: true }}
                                className="flex flex-col gap-2.5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <Textarea
                                            id="note"
                                            name="note"
                                            rows={3}
                                            required
                                            placeholder="Escribe una nota…"
                                            aria-label="Nota interna"
                                            aria-invalid={!!errors.note}
                                            className="min-h-[84px] text-[15px]"
                                        />
                                        {errors.note && (
                                            <span className="text-xs font-medium text-error">
                                                {errors.note}
                                            </span>
                                        )}
                                        <div className="flex justify-end">
                                            <Button
                                                type="submit"
                                                variant="secondary"
                                                size="sm"
                                                disabled={processing}
                                            >
                                                {processing && <Spinner />}
                                                Guardar nota
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                            {inquiry.notes.length === 0 ? (
                                <p className="m-0 rounded-[14px] border border-dashed border-border px-3.5 py-4 text-center text-sm text-muted-foreground">
                                    Aún no hay notas. Registra aquí cada
                                    contacto con el cliente.
                                </p>
                            ) : (
                                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                                    {inquiry.notes.map((note) => (
                                        <li
                                            key={note.id}
                                            className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-page px-3.5 py-3"
                                        >
                                            <div className="flex items-center gap-2">
                                                <AvatarInitials
                                                    name={note.author}
                                                    size="xs"
                                                />
                                                <span className="flex-1 text-[13px] font-semibold">
                                                    {note.author}
                                                </span>
                                                <span className="text-xs font-medium text-muted-foreground">
                                                    {timeAgo(note.created_at)}
                                                </span>
                                            </div>
                                            <div className="text-sm leading-relaxed text-pretty whitespace-pre-line">
                                                {note.note}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </aside>
                </div>
            </div>
        </>
    );
}

InquiryShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Consultas', href: InquiryController.index() },
        { title: 'Detalle', href: '#' },
    ],
};
