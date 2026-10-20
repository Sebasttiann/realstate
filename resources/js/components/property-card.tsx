import { Link } from '@inertiajs/react';
import { Bath, BedDouble, MapPin, Ruler } from 'lucide-react';
import PropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import StatusBadge from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatArea, formatPrice } from '@/lib/format';
import type { PublicProperty } from '@/types/models';

export default function PropertyCard({
    property,
}: {
    property: PublicProperty;
}) {
    const area = formatArea(property.built_area ?? property.total_area);

    return (
        <article className="th-lift group flex flex-col overflow-hidden rounded-[20px] border bg-card shadow-[var(--th-shadow-sm)]">
            <Link
                href={PropertyController.show.url(property.slug)}
                className="th-zoom relative block aspect-[4/3] overflow-hidden bg-muted"
            >
                {property.cover_url ? (
                    <img
                        src={property.cover_url}
                        alt={property.title}
                        loading="lazy"
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
                        Sin fotografía
                    </div>
                )}
                <Badge className="absolute top-3 left-3">
                    {property.operation_label}
                </Badge>
                {property.commercial_status !== 'available' && (
                    <StatusBadge
                        status={property.commercial_status}
                        label={property.commercial_label}
                        className="absolute top-3 right-3"
                    />
                )}
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase">
                        {property.property_label}
                    </p>
                    <h3 className="line-clamp-2 font-semibold">
                        {property.title}
                    </h3>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="size-3.5" />
                        {property.district}
                    </p>
                </div>

                <p className="text-xl font-bold">
                    {formatPrice(property.currency_symbol, property.price)}
                    {property.operation_type === 'rent' && (
                        <span className="text-sm font-normal text-muted-foreground">
                            {' '}
                            /mes
                        </span>
                    )}
                </p>

                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {property.bedrooms !== null && (
                        <li className="flex items-center gap-1">
                            <BedDouble className="size-4" /> {property.bedrooms}{' '}
                            dorm.
                        </li>
                    )}
                    {property.bathrooms !== null && (
                        <li className="flex items-center gap-1">
                            <Bath className="size-4" /> {property.bathrooms}{' '}
                            baños
                        </li>
                    )}
                    {area && (
                        <li className="flex items-center gap-1">
                            <Ruler className="size-4" /> {area}
                        </li>
                    )}
                </ul>

                <Button asChild className="mt-auto w-full">
                    <Link href={PropertyController.show.url(property.slug)}>
                        Ver propiedad
                    </Link>
                </Button>
            </div>
        </article>
    );
}
