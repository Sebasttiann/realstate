import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Bath,
    BedDouble,
    CalendarClock,
    Camera,
    Car,
    ChevronRight,
    ExternalLink,
    Eye,
    EyeOff,
    Globe,
    Mail,
    MapPin,
    Pencil,
    Phone,
    Ruler,
    Star,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import PublicPropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import StatusBadge from '@/components/status-badge';
import AvatarInitials from '@/components/th/avatar-initials';
import { Isotipo } from '@/components/th/brand-logo';
import ThBadge from '@/components/th/th-badge';
import { WhatsAppIcon } from '@/components/th/whatsapp';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
    formatArea,
    formatDate,
    formatNumber,
    formatPrice,
    timeAgo,
} from '@/lib/format';
import { formatPhone, whatsappUrl } from '@/lib/whatsapp';
import { dashboard } from '@/routes';
import type { AdminProperty } from '@/types/models';

type DetailProperty = AdminProperty & {
    public_url: string;
    updated_at: string | null;
    updated_by_name: string | null;
    amenities: { id: number; name: string }[];
    owner: {
        id: number;
        name: string;
        phone: string | null;
        email: string | null;
        is_deleted: boolean;
    } | null;
};

type RecentInquiry = {
    id: number;
    name: string;
    created_at: string;
    status: string;
    status_label: string;
    assignee: string | null;
};

type Props = {
    property: DetailProperty;
    recentInquiries: RecentInquiry[];
};

function Feature({
    icon: Icon,
    label,
    value,
}: {
    icon: LucideIcon;
    label: string;
    value: string;
}) {
    return (
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-border bg-page p-3.5">
            <span className="grid size-[34px] place-items-center rounded-full bg-surface text-foreground">
                <Icon className="size-[17px]" />
            </span>
            <div>
                <div className="text-xs font-medium text-muted-foreground">
                    {label}
                </div>
                <div className="mt-0.5 font-display text-base font-bold">
                    {value}
                </div>
            </div>
        </div>
    );
}

function Gallery({ property }: { property: DetailProperty }) {
    const images = property.images ?? [];
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);

    if (images.length === 0) {
        return (
            <div className="th-card flex h-[220px] flex-col items-center justify-center gap-2 text-muted-foreground">
                <Isotipo className="size-12 opacity-40" />
                <span className="text-sm font-semibold">Aún no hay fotos</span>
                <Link
                    href={PropertyController.edit.url(property.id)}
                    className="text-sm font-semibold text-primary"
                >
                    Subir fotos
                </Link>
            </div>
        );
    }

    const openAt = (position: number) => {
        setIndex(position);
        setOpen(true);
    };
    const thumbs = images.slice(1, 5);
    const extra = images.length - 5;

    return (
        <>
            <div className="grid gap-2.5 sm:h-[466px] sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:grid-rows-2">
                <button
                    type="button"
                    onClick={() => openAt(0)}
                    className="th-zoom relative h-64 overflow-hidden rounded-[20px] bg-surface-2 sm:row-span-2 sm:h-auto"
                >
                    <img
                        src={images[0].url}
                        alt={images[0].alt_text ?? property.title}
                        className="absolute inset-0 size-full object-cover"
                    />
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-[5px] text-xs font-bold text-foreground">
                        <Star className="size-[13px]" /> Portada
                    </span>
                    <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3 py-[5px] text-[13px] font-semibold text-stone-50">
                        <Camera className="size-3.5" /> 1/{images.length}
                    </span>
                </button>
                {thumbs.map((image, position) => (
                    <button
                        key={image.id}
                        type="button"
                        onClick={() => openAt(position + 1)}
                        className="th-zoom relative hidden overflow-hidden rounded-2xl bg-surface-2 sm:block"
                    >
                        <img
                            src={image.url}
                            alt={image.alt_text ?? ''}
                            loading="lazy"
                            className="absolute inset-0 size-full object-cover"
                        />
                        {position === thumbs.length - 1 && extra > 0 && (
                            <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-[color-mix(in_srgb,#241E1A_55%,transparent)] text-stone-50">
                                <span className="font-display text-[26px] font-bold">
                                    +{extra}
                                </span>
                                <span className="text-[13px] font-semibold">
                                    Ver todas
                                </span>
                            </span>
                        )}
                    </button>
                ))}
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-[calc(100%-2rem)] p-4 sm:max-w-4xl">
                    <DialogTitle className="sr-only">
                        Fotos de {property.title}
                    </DialogTitle>
                    <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-surface-2">
                        <img
                            src={images[index]?.url}
                            alt={images[index]?.alt_text ?? property.title}
                            className="size-full object-contain"
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {images.map((image, position) => (
                            <button
                                key={image.id}
                                type="button"
                                onClick={() => setIndex(position)}
                                aria-label={`Ver foto ${position + 1}`}
                                className={
                                    position === index
                                        ? 'h-14 w-20 flex-none overflow-hidden rounded-[10px] ring-2 ring-primary'
                                        : 'h-14 w-20 flex-none overflow-hidden rounded-[10px] opacity-70'
                                }
                            >
                                <img
                                    src={image.url}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

export default function PropertyShow({ property, recentInquiries }: Props) {
    const isPublished = property.publication_status === 'published';
    const publicUrl = PublicPropertyController.show.url(property.slug);
    // La URL absoluta viene del servidor para que SSR y cliente coincidan.
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(
        `${property.title} · ${formatPrice(property.currency_symbol, property.price)}\n${property.public_url}`,
    )}`;

    const location = [property.address, property.district, property.province]
        .filter(Boolean)
        .join(', ');
    const area = Number(property.built_area ?? property.total_area ?? 0);
    const pricePerM2 = area > 0 ? Number(property.price) / area : null;

    const features = [
        {
            icon: Ruler,
            label: 'Área',
            value: formatArea(property.built_area ?? property.total_area),
        },
        {
            icon: BedDouble,
            label: 'Dormitorios',
            value: property.bedrooms?.toString() ?? null,
        },
        {
            icon: Bath,
            label: 'Baños',
            value: property.bathrooms?.toString() ?? null,
        },
        {
            icon: Car,
            label: 'Estacionamientos',
            value: property.parking_spaces?.toString() ?? null,
        },
        {
            icon: CalendarClock,
            label: 'Antigüedad',
            value:
                property.age_years !== null
                    ? property.age_years === 0
                        ? 'Estreno'
                        : `${property.age_years} años`
                    : null,
        },
    ].filter(
        (
            feature,
        ): feature is { icon: LucideIcon; label: string; value: string } =>
            feature.value !== null,
    );

    const extras = [
        property.has_elevator ? 'Ascensor' : null,
        property.is_furnished ? 'Amoblado' : null,
        property.pets_allowed ? 'Mascotas permitidas' : null,
        property.floor_number !== null ? `Piso ${property.floor_number}` : null,
        property.floors !== null ? `${property.floors} pisos` : null,
    ].filter(Boolean) as string[];

    const togglePublication = () => {
        router.patch(
            PropertyController.publish.url(property.id),
            {},
            { preserveScroll: true },
        );
    };

    const lat = property.latitude ? Number(property.latitude) : null;
    const lng = property.longitude ? Number(property.longitude) : null;

    return (
        <>
            <Head title={property.title} />
            <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-1.5">
                            <ThBadge tone="outline">
                                {property.operation_label}
                            </ThBadge>
                            <StatusBadge
                                status={property.commercial_status}
                                label={property.commercial_label}
                            />
                            <StatusBadge
                                status={property.publication_status}
                                label={property.publication_label}
                            />
                        </div>
                        <h1 className="mt-2.5 font-display text-2xl leading-tight font-bold tracking-[-0.01em] sm:text-[26px]">
                            {property.title}
                        </h1>
                        <div className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="mt-0.5 size-[15px] flex-none" />
                            <span>
                                {location} · {property.code}
                                {property.updated_at &&
                                    ` · Actualizado ${timeAgo(property.updated_at)}`}
                                {property.updated_by_name &&
                                    ` por ${property.updated_by_name}`}
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {isPublished && (
                            <Button variant="whatsapp" asChild>
                                <a
                                    href={shareUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <WhatsAppIcon /> Compartir por WhatsApp
                                </a>
                            </Button>
                        )}
                        <Button variant="secondary" onClick={togglePublication}>
                            {isPublished ? <EyeOff /> : <Eye />}
                            {isPublished ? 'Despublicar' : 'Publicar'}
                        </Button>
                        <Button asChild>
                            <Link
                                href={PropertyController.edit.url(property.id)}
                            >
                                <Pencil /> Editar
                            </Link>
                        </Button>
                    </div>
                </div>

                <Gallery property={property} />

                <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="flex flex-col gap-5">
                        {features.length > 0 && (
                            <section className="th-card flex flex-col gap-4 p-6">
                                <h2 className="m-0 text-[17px] font-bold">
                                    Características
                                </h2>
                                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                                    {features.map((feature) => (
                                        <Feature
                                            key={feature.label}
                                            {...feature}
                                        />
                                    ))}
                                </div>
                                {(extras.length > 0 ||
                                    property.amenities.length > 0) && (
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            ...extras,
                                            ...property.amenities.map(
                                                (amenity) => amenity.name,
                                            ),
                                        ].map((label) => (
                                            <ThBadge key={label} tone="neutral">
                                                {label}
                                            </ThBadge>
                                        ))}
                                    </div>
                                )}
                            </section>
                        )}

                        {(property.short_description ||
                            property.description) && (
                            <section className="th-card flex flex-col gap-3 p-6">
                                <h2 className="m-0 text-[17px] font-bold">
                                    Descripción
                                </h2>
                                {property.short_description && (
                                    <p className="m-0 text-base leading-relaxed font-semibold text-pretty">
                                        {property.short_description}
                                    </p>
                                )}
                                {property.description && (
                                    <p className="m-0 text-base leading-relaxed text-pretty whitespace-pre-line">
                                        {property.description}
                                    </p>
                                )}
                            </section>
                        )}

                        <section className="th-card flex flex-col gap-3.5 p-6">
                            <div className="flex items-center">
                                <h2 className="m-0 flex-1 text-[17px] font-bold">
                                    Ubicación
                                </h2>
                                {lat !== null && lng !== null && (
                                    <a
                                        href={`https://www.google.com/maps?q=${lat},${lng}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1.5 text-[13px] font-semibold text-primary"
                                    >
                                        Abrir en Google Maps
                                        <ExternalLink className="size-[13px]" />
                                    </a>
                                )}
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <MapPin className="size-4 text-muted-foreground" />
                                {[location, property.region]
                                    .filter(Boolean)
                                    .join(', ')}
                            </div>
                            {property.reference && (
                                <p className="m-0 text-sm text-muted-foreground">
                                    Referencia: {property.reference}
                                </p>
                            )}
                            {lat !== null && lng !== null ? (
                                <iframe
                                    title="Mapa de ubicación"
                                    loading="lazy"
                                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.007}%2C${lat - 0.0055}%2C${lng + 0.007}%2C${lat + 0.0055}&layer=mapnik&marker=${lat}%2C${lng}`}
                                    className="block h-[280px] w-full rounded-[14px] border-0 bg-surface-2"
                                />
                            ) : (
                                <p className="m-0 rounded-[14px] bg-surface-2 px-4 py-6 text-center text-sm text-muted-foreground">
                                    Agrega latitud y longitud para mostrar el
                                    mapa.
                                </p>
                            )}
                        </section>

                        <section className="th-card overflow-hidden">
                            <div className="flex items-center px-6 pt-5 pb-3.5">
                                <h2 className="m-0 flex-1 text-[17px] font-bold">
                                    Consultas recibidas{' '}
                                    <span className="font-semibold text-muted-foreground">
                                        · {property.inquiries_count ?? 0}
                                    </span>
                                </h2>
                                {(property.inquiries_count ?? 0) > 0 && (
                                    <Link
                                        href={InquiryController.index.url({
                                            query: { property: property.code },
                                        })}
                                        className="text-[13px] font-semibold text-primary"
                                    >
                                        Ver las {property.inquiries_count}{' '}
                                        consultas
                                    </Link>
                                )}
                            </div>
                            {recentInquiries.length === 0 && (
                                <p className="border-t border-border px-6 py-6 text-sm text-muted-foreground">
                                    Esta propiedad aún no recibe consultas.
                                </p>
                            )}
                            {recentInquiries.map((inquiry) => (
                                <Link
                                    key={inquiry.id}
                                    href={InquiryController.show.url(
                                        inquiry.id,
                                    )}
                                    className="th-row grid grid-cols-[minmax(0,1fr)_auto_24px] items-center gap-3.5 border-t border-border px-6 py-[11px] text-[13px] sm:grid-cols-[minmax(0,1fr)_140px_128px_24px]"
                                >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span className="grid size-[30px] flex-none place-items-center rounded-full bg-surface-2 text-muted-foreground">
                                            <Globe className="size-3.5" />
                                        </span>
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold">
                                                {inquiry.name}
                                            </div>
                                            <div className="text-xs whitespace-nowrap text-muted-foreground">
                                                {formatDate(inquiry.created_at)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="hidden sm:block">
                                        {inquiry.assignee ? (
                                            <span className="inline-flex rounded-full bg-surface-2 px-2.5 py-[3px] text-xs font-semibold whitespace-nowrap">
                                                {inquiry.assignee}
                                            </span>
                                        ) : (
                                            <ThBadge tone="warning">
                                                Sin asignar
                                            </ThBadge>
                                        )}
                                    </div>
                                    <div>
                                        <StatusBadge
                                            status={inquiry.status}
                                            label={inquiry.status_label}
                                        />
                                    </div>
                                    <ChevronRight className="size-4 text-muted-foreground" />
                                </Link>
                            ))}
                        </section>
                    </div>

                    <div className="flex flex-col gap-5 xl:sticky xl:top-0">
                        <section className="th-card flex flex-col gap-3.5 p-6">
                            <span className="th-label">
                                {property.operation_type === 'rent'
                                    ? 'Alquiler mensual'
                                    : 'Precio de venta'}
                            </span>
                            <div className="font-display text-[34px] leading-none font-bold tracking-[-0.01em] tabular-nums">
                                {formatPrice(
                                    property.currency_symbol,
                                    property.price,
                                )}
                            </div>
                            <div className="h-px bg-border" />
                            <div className="grid grid-cols-[1fr_auto] gap-2.5 text-sm">
                                {pricePerM2 !== null && (
                                    <>
                                        <span className="text-muted-foreground">
                                            Precio por m²
                                        </span>
                                        <span className="font-semibold">
                                            {property.currency_symbol}{' '}
                                            {formatNumber(
                                                Math.round(pricePerM2),
                                            )}
                                        </span>
                                    </>
                                )}
                                <span className="text-muted-foreground">
                                    Moneda original
                                </span>
                                <span className="font-semibold">
                                    {property.currency === 'PEN'
                                        ? 'Soles (S/)'
                                        : 'Dólares (US$)'}
                                </span>
                            </div>
                        </section>

                        <section className="th-card flex flex-col gap-3.5 p-6">
                            <span className="th-label">Propietario</span>
                            {property.owner ? (
                                <>
                                    <div className="flex items-center gap-3">
                                        <AvatarInitials
                                            name={property.owner.name}
                                            size="lg"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <Link
                                                href={ContactController.edit.url(
                                                    property.owner.id,
                                                )}
                                                className="text-[15px] font-bold text-primary"
                                            >
                                                {property.owner.name}
                                            </Link>
                                            <div className="mt-1">
                                                <ThBadge tone="soft">
                                                    Propietario
                                                </ThBadge>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 text-sm">
                                        {property.owner.phone && (
                                            <div className="flex items-center gap-2.5">
                                                <Phone className="size-[15px] text-muted-foreground" />
                                                {formatPhone(
                                                    property.owner.phone,
                                                )}
                                            </div>
                                        )}
                                        {property.owner.email && (
                                            <div className="flex items-center gap-2.5 break-all">
                                                <Mail className="size-[15px] flex-none text-muted-foreground" />
                                                {property.owner.email}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        {whatsappUrl(property.owner.phone) && (
                                            <Button
                                                variant="whatsapp"
                                                size="icon"
                                                asChild
                                            >
                                                <a
                                                    href={
                                                        whatsappUrl(
                                                            property.owner
                                                                .phone,
                                                        ) ?? '#'
                                                    }
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    aria-label="Escribir al propietario por WhatsApp"
                                                >
                                                    <WhatsAppIcon />
                                                </a>
                                            </Button>
                                        )}
                                        <Button
                                            variant="secondary"
                                            className="flex-1"
                                            asChild
                                        >
                                            <Link
                                                href={ContactController.edit.url(
                                                    property.owner.id,
                                                )}
                                            >
                                                Ver ficha en Directorio
                                                <ArrowRight />
                                            </Link>
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="m-0 text-sm text-muted-foreground">
                                        Esta propiedad aún no tiene propietario
                                        asignado.
                                    </p>
                                    <Button variant="secondary" asChild>
                                        <Link
                                            href={PropertyController.edit.url(
                                                property.id,
                                            )}
                                        >
                                            Asignar propietario
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </section>

                        <section className="th-card flex flex-col gap-2.5 p-6">
                            <span className="th-label">Publicación</span>
                            <div className="flex items-center gap-2">
                                <StatusBadge
                                    status={property.publication_status}
                                    label={property.publication_label}
                                />
                                {isPublished && property.published_at && (
                                    <span className="text-[13px] text-muted-foreground">
                                        desde el{' '}
                                        {formatDate(property.published_at)}
                                    </span>
                                )}
                            </div>
                            {isPublished ? (
                                <a
                                    href={publicUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1.5 text-sm font-semibold text-primary"
                                >
                                    Ver en el portal público
                                    <ExternalLink className="size-3.5" />
                                </a>
                            ) : (
                                <p className="m-0 text-sm text-muted-foreground">
                                    Solo visible en el panel.
                                </p>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}

PropertyShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Propiedades', href: PropertyController.index() },
        { title: 'Detalle', href: '#' },
    ],
};
