import { Head } from '@inertiajs/react';
import ContactController from '@/actions/App/Http/Controllers/Dashboard/ContactController';
import ContactForm from '@/components/contact-form';
import PageHeader from '@/components/th/page-header';
import { dashboard } from '@/routes';
import type { ContactOptions } from '@/types/models';

type Props = {
    defaultType: string;
    options: ContactOptions;
    staff: { id: number; name: string }[];
};

export default function CreateContact({ defaultType, options, staff }: Props) {
    return (
        <>
            <Head title="Nuevo contacto" />
            <div className="flex max-w-4xl flex-col gap-5">
                <PageHeader
                    title="Nuevo contacto"
                    subtitle="Agrega una persona o empresa al directorio de la inmobiliaria."
                />
                <ContactForm
                    form={ContactController.store.form()}
                    options={options}
                    staff={staff}
                    defaultType={defaultType}
                    cancelHref={ContactController.index.url()}
                    submitLabel="Guardar contacto"
                />
            </div>
        </>
    );
}

CreateContact.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Directorio', href: ContactController.index() },
        { title: 'Nuevo contacto', href: ContactController.create() },
    ],
};
