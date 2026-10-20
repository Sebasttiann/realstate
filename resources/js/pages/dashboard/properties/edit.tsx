import { Head, Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import PropertyActionsMenu from '@/components/property-actions-menu';
import PropertyForm from '@/components/property-form';
import StatusBadge from '@/components/status-badge';
import PageHeader from '@/components/th/page-header';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import type {
    AdminProperty,
    AmenityOption,
    OwnerOption,
    PropertyOptions,
} from '@/types/models';

type Props = {
    property: AdminProperty;
    options: PropertyOptions;
    amenities: AmenityOption[];
    owners: OwnerOption[];
};

export default function EditProperty({
    property,
    options,
    amenities,
    owners,
}: Props) {
    return (
        <>
            <Head title={`Editar ${property.code}`} />
            <div className="flex flex-col gap-5">
                <PageHeader
                    title={property.title}
                    badges={
                        <>
                            <StatusBadge
                                status={property.publication_status}
                                label={property.publication_label}
                            />
                            <StatusBadge
                                status={property.commercial_status}
                                label={property.commercial_label}
                            />
                        </>
                    }
                    subtitle={`${property.code} · ${property.operation_label} · ${property.district}`}
                    actions={
                        <>
                            <Button variant="secondary" asChild>
                                <Link
                                    href={PropertyController.show.url(
                                        property.id,
                                    )}
                                >
                                    <Eye /> Ver ficha
                                </Link>
                            </Button>
                            <PropertyActionsMenu
                                property={property}
                                className="size-10 border border-border bg-surface"
                            />
                        </>
                    }
                />
                <PropertyForm
                    form={PropertyController.update.form(property.id)}
                    options={options}
                    amenities={amenities}
                    owners={owners}
                    property={property}
                    cancelHref={PropertyController.show.url(property.id)}
                    submitLabel="Guardar cambios"
                />
            </div>
        </>
    );
}

EditProperty.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Propiedades', href: PropertyController.index() },
        { title: 'Editar', href: '#' },
    ],
};
