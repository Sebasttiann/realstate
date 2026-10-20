import { Head } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Dashboard/UserController';
import PageHeader from '@/components/th/page-header';
import UserForm from '@/components/user-form';
import { dashboard } from '@/routes';
import type { Option, StaffUser } from '@/types/models';

export default function EditUser({
    user,
    roles,
}: {
    user: StaffUser;
    roles: Option[];
}) {
    return (
        <>
            <Head title={`Editar ${user.name}`} />
            <div className="flex max-w-xl flex-col gap-5">
                <PageHeader
                    title={`Editar a ${user.name}`}
                    subtitle="Cambia sus datos, su rol o su acceso al panel."
                />
                <section className="th-card p-6">
                    <UserForm
                        form={UserController.update.form(user.id)}
                        roles={roles}
                        user={user}
                        submitLabel="Guardar cambios"
                    />
                </section>
            </div>
        </>
    );
}

EditUser.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Usuarios', href: UserController.index() },
        { title: 'Editar', href: '#' },
    ],
};
