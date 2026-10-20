import { Head } from '@inertiajs/react';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import PropertyForm from '@/components/property-form';
import PageHeader from '@/components/th/page-header';
import ThBadge from '@/components/th/th-badge';
import { dashboard } from '@/routes';
import type {
    AmenityOption,
    OwnerOption,
    PropertyOptions,
} from '@/types/models';

type Props = {
    options: PropertyOptions;
    amenities: AmenityOption[];
    owners: OwnerOption[];
};

export default function CreateProperty({ options, amenities, owners }: Props) {
    return (
        <>
            <Head title="Nueva propiedad" />
            <div className="flex flex-col gap-5">
                <PageHeader
                    title="Nueva propiedad"
                    badges={<ThBadge tone="neutral">Borrador</ThBadge>}
                    subtitle="El código se asigna al guardar. Puedes guardarla como borrador y publicarla después."
                />
                <PropertyForm
                    form={PropertyController.store.form()}
                    options={options}
                    amenities={amenities}
                    owners={owners}
                    cancelHref={PropertyController.index.url()}
                    submitLabel="Crear propiedad"
                />
            </div>
        </>
    );
}

CreateProperty.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Propiedades', href: PropertyController.index() },
        { title: 'Nueva propiedad', href: PropertyController.create() },
    ],
};
