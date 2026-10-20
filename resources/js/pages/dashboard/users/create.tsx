import { Head } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Dashboard/UserController';
import PageHeader from '@/components/th/page-header';
import UserForm from '@/components/user-form';
import { dashboard } from '@/routes';
import type { Option } from '@/types/models';

export default function CreateUser({ roles }: { roles: Option[] }) {
    return (
        <>
            <Head title="Nuevo usuario" />
            <div className="flex max-w-xl flex-col gap-5">
                <PageHeader
                    title="Nuevo usuario"
                    subtitle="Tendrá acceso al panel de TuHogar. Solo los administradores crean usuarios."
                />
                <section className="th-card p-6">
                    <UserForm
                        form={UserController.store.form()}
                        roles={roles}
                        submitLabel="Crear usuario"
                    />
                </section>
            </div>
        </>
    );
}

CreateUser.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Usuarios', href: UserController.index() },
        { title: 'Nuevo usuario', href: UserController.create() },
    ],
};
