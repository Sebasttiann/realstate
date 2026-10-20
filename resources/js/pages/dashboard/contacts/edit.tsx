import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Ellipsis,
    Globe,
    Mail,
    Phone,
    Trash2,
    UserCheck,
    UserX,
} from 'lucide-react';
import { useState } from 'react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import ContactForm from '@/components/contact-form';
import StatusBadge from '@/components/status-badge';
import AvatarInitials from '@/components/th/avatar-initials';
import { Isotipo } from '@/components/th/brand-logo';
import ConfirmDialog from '@/components/th/confirm-dialog';
import { WhatsAppIcon } from '@/components/th/whatsapp';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDate, formatPrice, timeAgo } from '@/lib/format';
import { formatPhone, whatsappUrl } from '@/lib/whatsapp';
import { dashboard } from '@/routes';
import type { Auth } from '@/types';
import type { ContactDetail, ContactOptions } from '@/types/models';

type OwnedProperty = {
    id: number;
    code: string;
    title: string;
    operation_label: string;
    operation_type: string;
    price: string;
    currency_symbol: string;
    cover_url: string | null;
    images_count: number;
    inquiries_count: number;
    commercial_status: string;
    commercial_label: string;
    publication_status: string;
    publication_label: string;
};

type LinkedInquiry = {
    id: number;
    number: string;
    property_title: string;
    property_code: string;
    status: string;
    status_label: string;
    created_at: string;
};

type Props = {
    contact: ContactDetail & { updated_at: string | null };
    properties: OwnedProperty[];
    inquiries: LinkedInquiry[];
    options: ContactOptions;
    staff: { id: number; name: string }[];
};

function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="relative rounded-[14px] border border-border bg-page p-3.5">
            <span className="absolute top-3.5 right-3.5 size-[7px] rounded-full bg-ocre" />
            <div className="text-xs font-medium text-muted-foreground">
                {label}
            </div>
            <div className="mt-1 font-display text-[22px] font-bold">
                {value}
            </div>
        </div>
    );
}

function PropertiesPanel({ properties }: { properties: OwnedProperty[] }) {
    return (
        <>
            {properties.length === 0 && (
                <p className="m-0 border-t border-border px-5 py-5 text-sm text-muted-foreground">
                    Aún no tiene propiedades vinculadas. Asígnalo como
                    propietario desde el formulario de una propiedad.
                </p>
            )}
            {properties.map((property) => (
                <Link
                    key={property.id}
                    href={PropertyController.show.url(property.id)}
                    className="th-row flex gap-3 border-t border-border px-5 py-3.5"
                >
                    <div className="th-zoom relative h-16 w-[84px] flex-none overflow-hidden rounded-[12px] bg-surface-2">
                        {property.cover_url ? (
                            <img
                                src={property.cover_url}
                                alt=""
                                loading="lazy"
                                className="size-full object-cover"
                            />
                        ) : (
                            <div className="grid size-full place-items-center">
                                <Isotipo className="size-6 opacity-40" />
                            </div>
                        )}
                        {property.images_count > 0 && (
                            <span className="absolute right-1 bottom-1 rounded-full bg-stone-900 px-[5px] py-px text-[10px] font-semibold text-stone-50">
                                {property.images_count}
                            </span>
                        )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                        <div className="text-sm leading-snug font-semibold">
                            {property.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {property.code} · {property.inquiries_count}{' '}
                            {property.inquiries_count === 1
                                ? 'consulta'
                                : 'consultas'}
                        </div>
                        <div className="font-display text-sm font-bold tabular-nums">
                            {formatPrice(
                                property.currency_symbol,
                                property.price,
                            )}
                            {property.operation_type === 'rent' && (
                                <span className="font-sans text-xs font-normal text-muted-foreground">
                                    {' '}
                                    /mes
                                </span>
                            )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap gap-1.5">
                            <StatusBadge
                                status={property.commercial_status}
                                label={property.commercial_label}
                            />
                            <StatusBadge
                                status={property.publication_status}
                                label={property.publication_label}
                            />
                        </div>
                    </div>
                </Link>
            ))}
        </>
    );
}

function InquiriesPanel({ inquiries }: { inquiries: LinkedInquiry[] }) {
    return (
        <>
            {inquiries.length === 0 && (
                <p className="m-0 border-t border-border px-5 py-5 text-sm text-muted-foreground">
                    Sin consultas vinculadas. Se vinculan al agregar una
                    consulta del portal al directorio.
                </p>
            )}
            {inquiries.map((inquiry) => (
                <Link
                    key={inquiry.id}
                    href={InquiryController.show.url(inquiry.id)}
                    className="th-row flex items-start gap-3 border-t border-border px-5 py-3.5"
                >
                    <span className="grid size-8 flex-none place-items-center rounded-full bg-surface-2 text-muted-foreground">
                        <Globe className="size-[15px]" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                        <div className="flex items-center gap-2">
                            <span className="flex-1 text-sm font-semibold">
                                #{inquiry.number}
                            </span>
                            <StatusBadge
                                status={inquiry.status}
                                label={inquiry.status_label}
                            />
                        </div>
                        <div className="text-[13px]">
                            {inquiry.property_title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {inquiry.property_code} ·{' '}
                            {formatDate(inquiry.created_at)}
                        </div>
                    </div>
                </Link>
            ))}
        </>
    );
}

export default function EditContact({
    contact,
    properties,
    inquiries,
    options,
    staff,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [confirm, setConfirm] = useState<'deactivate' | 'delete' | null>(
        null,
    );
    const isOwner = contact.type === 'owner';
    const active = contact.status === 'active';
    const waUrl = whatsappUrl(contact.phone);

    const toggle = () =>
        router.patch(
            ContactController.toggle.url(contact.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setConfirm(null),
            },
        );

    const remove = () =>
        router.delete(ContactController.destroy.url(contact.id), {
            onFinish: () => setConfirm(null),
        });

    const meta = [
        contact.created_at
            ? `Registrado el ${formatDate(contact.created_at)}`
            : null,
        contact.updated_at
            ? `actualizado ${timeAgo(contact.updated_at)}`
            : null,
    ]
        .filter(Boolean)
        .join(' · ');

    const consultedProperties = properties.reduce(
        (total, property) => total + property.inquiries_count,
        0,
    );
    const openInquiries = inquiries.filter(
        (inquiry) => !['closed', 'discarded'].includes(inquiry.status),
    ).length;

    return (
        <>
            <Head title={contact.name} />
            <div className="flex flex-col gap-5">
                <section className="th-card flex flex-col gap-4 px-6 py-[22px] md:flex-row md:items-center md:gap-[18px]">
                    <AvatarInitials name={contact.name} size="xl" />
                    <div className="min-w-0 flex-1">
                        <h1 className="m-0 font-display text-2xl leading-tight font-bold tracking-[-0.01em] sm:text-[26px]">
                            {contact.name}
                        </h1>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <StatusBadge
                                status={contact.type}
                                label={contact.type_label}
                            />
                            <StatusBadge
                                status={active ? 'active' : 'inactive'}
                                label={contact.status_label}
                            />
                            <span className="ml-1 text-[13px] text-muted-foreground">
                                {meta}
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {waUrl && (
                            <Button variant="whatsapp" asChild>
                                <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <WhatsAppIcon /> WhatsApp
                                </a>
                            </Button>
                        )}
                        {contact.phone && (
                            <Button variant="secondary" asChild>
                                <a href={`tel:${contact.phone}`}>
                                    <Phone /> Llamar
                                </a>
                            </Button>
                        )}
                        {contact.email && (
                            <Button variant="secondary" asChild>
                                <a href={`mailto:${contact.email}`}>
                                    <Mail /> Correo
                                </a>
                            </Button>
                        )}
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                aria-label="Más acciones"
                                className="grid size-10 place-items-center rounded-full border border-border bg-surface outline-none hover:bg-surface-2"
                            >
                                <Ellipsis className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                {active ? (
                                    <DropdownMenuItem
                                        onSelect={() =>
                                            setConfirm('deactivate')
                                        }
                                    >
                                        <UserX /> Desactivar contacto
                                    </DropdownMenuItem>
                                ) : (
                                    <DropdownMenuItem onSelect={toggle}>
                                        <UserCheck /> Activar contacto
                                    </DropdownMenuItem>
                                )}
                                {auth.user.role === 'admin' && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onSelect={() =>
                                                setConfirm('delete')
                                            }
                                            className="font-semibold text-error focus:text-error [&_svg]:!text-error"
                                        >
                                            <Trash2 /> Eliminar contacto
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </section>

                <ContactForm
                    form={ContactController.update.form(contact.id)}
                    options={options}
                    staff={staff}
                    contact={contact}
                    cancelHref={ContactController.index.url()}
                    submitLabel="Guardar cambios"
                    aside={
                        <>
                            <section
                                id="relacionados"
                                className="th-card scroll-mt-6 overflow-hidden"
                            >
                                <div className="flex items-center gap-2 px-5 pt-5 pb-3.5">
                                    <h2 className="m-0 flex-1 text-[17px] font-bold">
                                        {isOwner ? 'Propiedades' : 'Consultas'}{' '}
                                        <span className="font-semibold text-muted-foreground">
                                            ·{' '}
                                            {isOwner
                                                ? properties.length
                                                : inquiries.length}
                                        </span>
                                    </h2>
                                    {isOwner && (
                                        <Link
                                            href={PropertyController.create()}
                                            className="text-[13px] font-semibold text-primary"
                                        >
                                            Nueva propiedad
                                        </Link>
                                    )}
                                </div>
                                {isOwner ? (
                                    <PropertiesPanel properties={properties} />
                                ) : (
                                    <InquiriesPanel inquiries={inquiries} />
                                )}
                            </section>
                            <section className="th-card grid grid-cols-2 gap-3 p-5">
                                {isOwner ? (
                                    <>
                                        <Stat
                                            label="Propiedades"
                                            value={properties.length}
                                        />
                                        <Stat
                                            label="Consultas recibidas"
                                            value={consultedProperties}
                                        />
                                    </>
                                ) : (
                                    <>
                                        <Stat
                                            label="Consultas"
                                            value={inquiries.length}
                                        />
                                        <Stat
                                            label="Abiertas"
                                            value={openInquiries}
                                        />
                                    </>
                                )}
                            </section>
                            {contact.phone && (
                                <p className="m-0 px-1 text-xs text-muted-foreground">
                                    Teléfono principal:{' '}
                                    {formatPhone(contact.phone)}
                                </p>
                            )}
                        </>
                    }
                />
            </div>

            <ConfirmDialog
                open={confirm === 'deactivate'}
                onOpenChange={(open) => !open && setConfirm(null)}
                icon={<UserX />}
                title={`¿Desactivar a ${contact.name}?`}
                description="Dejará de aparecer en los buscadores de propiedades y consultas. Su historial se conserva y puedes volver a activarlo cuando quieras."
                confirmLabel="Desactivar"
                confirmIcon={<UserX />}
                onConfirm={toggle}
            />
            <ConfirmDialog
                open={confirm === 'delete'}
                onOpenChange={(open) => !open && setConfirm(null)}
                icon={<Trash2 />}
                title={`¿Eliminar a ${contact.name}?`}
                description={
                    isOwner && properties.length > 0
                        ? 'Tiene propiedades vinculadas: primero reasígnalas o desvincúlalas.'
                        : 'Se quitará del directorio. Esta acción solo la puede hacer un administrador.'
                }
                confirmLabel="Eliminar"
                confirmIcon={<Trash2 />}
                onConfirm={remove}
            />
        </>
    );
}

EditContact.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Directorio', href: ContactController.index() },
        { title: 'Ficha', href: '#' },
    ],
};
