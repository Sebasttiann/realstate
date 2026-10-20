import { Form, Head, Link } from '@inertiajs/react';
import { Check, ChevronLeft, MapPin } from 'lucide-react';
import { useState } from 'react';
import InquiryController from '@/actions/App/Http/Controllers/Public/InquiryController';
import PropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import FormField from '@/components/form-field';
import StatusBadge from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatArea, formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { PublicProperty } from '@/types/models';

type Feature = { label: string; value: string | null };

export default function PropertyShow({
    property,
}: {
    property: PublicProperty;
}) {
    const images = property.images ?? [];
    const [activeIndex, setActiveIndex] = useState(0);
    const activeImage = images[activeIndex];

    const features: Feature[] = [
        { label: 'Área total', value: formatArea(property.total_area) },
        { label: 'Área construida', value: formatArea(property.built_area) },
        { label: 'Dormitorios', value: property.bedrooms?.toString() ?? null },
        { label: 'Baños', value: property.bathrooms?.toString() ?? null },
        {
            label: 'Estacionamientos',
            value: property.parking_spaces?.toString() ?? null,
        },
        {
            label: 'Antigüedad',
            value:
                property.age_years !== null
                    ? `${property.age_years} años`
                    : null,
        },
        { label: 'Pisos', value: property.floors?.toString() ?? null },
        { label: 'Piso', value: property.floor_number?.toString() ?? null },
        { label: 'Ascensor', value: property.has_elevator ? 'Sí' : null },
        { label: 'Amoblado', value: property.is_furnished ? 'Sí' : null },
        {
            label: 'Mascotas permitidas',
            value: property.pets_allowed ? 'Sí' : null,
        },
    ].filter((feature) => feature.value !== null);

    const location = [
        property.address,
        property.district,
        property.province,
        property.region,
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <>
            <Head title={property.title} />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
                <Link
                    href={PropertyController.index()}
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ChevronLeft className="size-4" /> Volver a propiedades
                </Link>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
                    <div className="min-w-0 space-y-8">
                        <section
                            aria-label="Galería de fotografías"
                            className="space-y-3"
                        >
                            <div className="aspect-[16/10] overflow-hidden rounded-xl bg-muted">
                                {activeImage ? (
                                    <img
                                        src={activeImage.url}
                                        alt={
                                            activeImage.alt_text ??
                                            property.title
                                        }
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <div className="flex size-full items-center justify-center text-muted-foreground">
                                        Sin fotografías
                                    </div>
                                )}
                            </div>
                            {images.length > 1 && (
                                <div className="flex gap-2 overflow-x-auto pb-1">
                                    {images.map((image, index) => (
                                        <button
                                            key={image.id}
                                            type="button"
                                            onClick={() =>
                                                setActiveIndex(index)
                                            }
                                            aria-label={`Ver fotografía ${index + 1}`}
                                            className={cn(
                                                'h-16 w-24 shrink-0 overflow-hidden rounded-md border-2',
                                                index === activeIndex
                                                    ? 'border-primary'
                                                    : 'border-transparent opacity-70',
                                            )}
                                        >
                                            <img
                                                src={image.url}
                                                alt=""
                                                loading="lazy"
                                                className="size-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge>{property.operation_label}</Badge>
                                <Badge variant="outline">
                                    {property.property_label}
                                </Badge>
                                <StatusBadge
                                    status={property.commercial_status}
                                    label={property.commercial_label}
                                />
                                <span className="text-xs text-muted-foreground">
                                    Código: {property.code}
                                </span>
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                {property.title}
                            </h1>
                            <p className="flex items-center gap-1 text-muted-foreground">
                                <MapPin className="size-4" /> {location}
                            </p>
                            {property.reference && (
                                <p className="text-sm text-muted-foreground">
                                    Referencia: {property.reference}
                                </p>
                            )}
                        </section>

                        {property.description && (
                            <section className="space-y-2">
                                <h2 className="text-lg font-semibold">
                                    Descripción
                                </h2>
                                <p className="whitespace-pre-line text-muted-foreground">
                                    {property.description}
                                </p>
                            </section>
                        )}

                        {features.length > 0 && (
                            <section className="space-y-3">
                                <h2 className="text-lg font-semibold">
                                    Características
                                </h2>
                                <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                                    {features.map((feature) => (
                                        <div
                                            key={feature.label}
                                            className="flex justify-between border-b py-2 text-sm"
                                        >
                                            <dt className="text-muted-foreground">
                                                {feature.label}
                                            </dt>
                                            <dd className="font-medium">
                                                {feature.value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </section>
                        )}

                        {property.amenities &&
                            property.amenities.length > 0 && (
                                <section className="space-y-3">
                                    <h2 className="text-lg font-semibold">
                                        Comodidades
                                    </h2>
                                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                        {property.amenities.map((amenity) => (
                                            <li
                                                key={amenity.id}
                                                className="flex items-center gap-2 text-sm"
                                            >
                                                <Check className="size-4 text-emerald-600" />{' '}
                                                {amenity.name}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                        {property.latitude && property.longitude && (
                            <section className="space-y-3">
                                <h2 className="text-lg font-semibold">
                                    Ubicación
                                </h2>
                                <iframe
                                    title="Mapa de ubicación"
                                    loading="lazy"
                                    className="h-72 w-full rounded-xl border"
                                    src={`https://maps.google.com/maps?q=${property.latitude},${property.longitude}&z=16&output=embed`}
                                />
                            </section>
                        )}
                    </div>

                    <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                        <div className="rounded-xl border bg-card p-5">
                            <p className="text-sm text-muted-foreground">
                                {property.operation_type === 'rent'
                                    ? 'Alquiler mensual'
                                    : 'Precio de venta'}
                            </p>
                            <p className="text-3xl font-bold">
                                {formatPrice(
                                    property.currency_symbol,
                                    property.price,
                                )}
                            </p>
                        </div>

                        <div className="rounded-xl border bg-card p-5">
                            <h2 className="mb-1 text-lg font-semibold">
                                Consultar por esta propiedad
                            </h2>
                            <p className="mb-4 text-sm text-muted-foreground">
                                Déjanos tus datos y te contactaremos a la
                                brevedad.
                            </p>

                            <Form
                                {...InquiryController.store.form(property.slug)}
                                resetOnSuccess
                                options={{ preserveScroll: true }}
                                className="space-y-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        {/* Honeypot contra spam: los usuarios reales no lo ven. */}
                                        <div
                                            className="hidden"
                                            aria-hidden="true"
                                        >
                                            <input
                                                type="text"
                                                name="website"
                                                tabIndex={-1}
                                                autoComplete="off"
                                            />
                                        </div>

                                        <FormField
                                            label="Nombre"
                                            htmlFor="inq-name"
                                            error={errors.name}
                                        >
                                            <Input
                                                id="inq-name"
                                                name="name"
                                                autoComplete="name"
                                                required
                                            />
                                        </FormField>
                                        <FormField
                                            label="Teléfono"
                                            htmlFor="inq-phone"
                                            error={errors.phone}
                                        >
                                            <Input
                                                id="inq-phone"
                                                name="phone"
                                                type="tel"
                                                autoComplete="tel"
                                                required
                                            />
                                        </FormField>
                                        <FormField
                                            label="Correo electrónico"
                                            htmlFor="inq-email"
                                            error={errors.email}
                                        >
                                            <Input
                                                id="inq-email"
                                                name="email"
                                                type="email"
                                                autoComplete="email"
                                                required
                                            />
                                        </FormField>
                                        <FormField
                                            label="Mensaje"
                                            htmlFor="inq-message"
                                            error={errors.message}
                                        >
                                            <Textarea
                                                id="inq-message"
                                                name="message"
                                                rows={4}
                                                required
                                                defaultValue={`Hola, me interesa esta propiedad (${property.code}). ¿Sigue disponible?`}
                                            />
                                        </FormField>

                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={processing}
                                            data-test="send-inquiry"
                                        >
                                            {processing && <Spinner />}
                                            Enviar consulta
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}
