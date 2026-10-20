import { Head, router, usePage } from '@inertiajs/react';
import {
    Ellipsis,
    Lock,
    Search,
    UserCheck,
    UserPlus,
    UserX,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import UserController from '@/actions/App/Http/Controllers/Dashboard/UserController';
import StatusBadge from '@/components/status-badge';
import AvatarInitials from '@/components/th/avatar-initials';
import { Segmented } from '@/components/th/chip';
import ConfirmDialog from '@/components/th/confirm-dialog';
import PageHeader from '@/components/th/page-header';
import ThBadge from '@/components/th/th-badge';
import UserForm from '@/components/user-form';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { Auth } from '@/types';
import type { Option, StaffUser } from '@/types/models';

type Props = {
    users: StaffUser[];
    roles: Option[];
};

type Drawer = { mode: 'create' } | { mode: 'edit'; user: StaffUser } | null;

export default function UsersIndex({ users, roles }: Props) {
    const page = usePage<{ auth: Auth }>();
    const { auth } = page.props;
    // «Nuevo usuario» desde el menú Nuevo llega con ?nuevo=1 y abre el drawer.
    const opensNew = page.url.includes('nuevo=');

    const [drawer, setDrawer] = useState<Drawer>(
        opensNew ? { mode: 'create' } : null,
    );
    const [search, setSearch] = useState('');
    const [role, setRole] = useState('');
    const [toDeactivate, setToDeactivate] = useState<StaffUser | null>(null);

    const admins = users.filter((user) => user.role === 'admin').length;
    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();

        return users.filter(
            (user) =>
                (role === '' || user.role === role) &&
                (term === '' ||
                    user.name.toLowerCase().includes(term) ||
                    user.email.toLowerCase().includes(term)),
        );
    }, [users, search, role]);

    const toggle = (user: StaffUser) =>
        router.patch(
            UserController.toggle.url(user.id),
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setToDeactivate(null),
            },
        );

    const columns =
        'grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_150px_110px_140px]';

    return (
        <>
            <Head title="Usuarios" />
            <div className="flex flex-col gap-4">
                <PageHeader
                    title="Usuarios"
                    count={`${users.length} usuarios`}
                    subtitle={
                        <span className="flex items-center gap-1.5">
                            <Lock className="size-3.5" />
                            Solo visible para administradores · {admins}{' '}
                            {admins === 1 ? 'administrador' : 'administradores'}
                            , {users.length - admins}{' '}
                            {users.length - admins === 1
                                ? 'asistente'
                                : 'asistentes'}
                        </span>
                    }
                    actions={
                        <Button onClick={() => setDrawer({ mode: 'create' })}>
                            <UserPlus /> Nuevo usuario
                        </Button>
                    }
                />

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <label className="flex h-10 items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3.5 text-muted-foreground focus-within:border-primary focus-within:shadow-[var(--th-focus-ring)] sm:w-[320px]">
                        <Search className="size-4 flex-none" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Buscar por nombre o correo"
                            aria-label="Buscar usuarios"
                            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                    </label>
                    <Segmented
                        size="sm"
                        value={role}
                        onChange={setRole}
                        options={[
                            { value: '', label: 'Todos' },
                            { value: 'admin', label: 'Administradores' },
                            { value: 'assistant', label: 'Asistentes' },
                        ]}
                    />
                </div>

                <section className="th-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <div className="min-w-[820px]">
                            <div
                                className={cn(
                                    'th-label grid gap-3.5 border-b border-border bg-page px-5 py-2.5',
                                    columns,
                                )}
                            >
                                <span>Nombre</span>
                                <span>Correo</span>
                                <span>Rol</span>
                                <span>Estado</span>
                                <span className="text-right">Acciones</span>
                            </div>
                            {visible.length === 0 && (
                                <p className="m-0 px-5 py-8 text-center text-sm text-muted-foreground">
                                    No hay usuarios con esos filtros.
                                </p>
                            )}
                            {visible.map((user) => {
                                const self = user.id === auth.user.id;
                                const isAdmin = user.role === 'admin';

                                return (
                                    <div
                                        key={user.id}
                                        className={cn(
                                            'th-row grid items-center gap-3.5 border-b border-border px-5 py-3 text-[13px] last:border-b-0',
                                            columns,
                                            self && 'bg-page',
                                        )}
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <AvatarInitials
                                                name={user.name}
                                                className={cn(
                                                    'size-[38px] text-[13px]',
                                                    isAdmin &&
                                                        'bg-foreground text-surface',
                                                    !user.is_active &&
                                                        'opacity-55',
                                                )}
                                            />
                                            <span
                                                className={cn(
                                                    'truncate text-sm font-semibold',
                                                    !user.is_active &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                {user.name}
                                            </span>
                                            {self && (
                                                <ThBadge
                                                    tone="soft"
                                                    dot={false}
                                                >
                                                    Tú
                                                </ThBadge>
                                            )}
                                        </div>
                                        <div className="truncate text-muted-foreground">
                                            {user.email}
                                        </div>
                                        <div>
                                            <ThBadge
                                                tone={
                                                    isAdmin
                                                        ? 'admin'
                                                        : 'outline'
                                                }
                                            >
                                                {user.role_label}
                                            </ThBadge>
                                        </div>
                                        <div>
                                            <StatusBadge
                                                status={
                                                    user.is_active
                                                        ? 'active'
                                                        : 'inactive'
                                                }
                                                label={
                                                    user.is_active
                                                        ? 'Activo'
                                                        : 'Inactivo'
                                                }
                                            />
                                        </div>
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() =>
                                                    setDrawer({
                                                        mode: 'edit',
                                                        user,
                                                    })
                                                }
                                            >
                                                Editar
                                            </Button>
                                            {self ? (
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <span
                                                            tabIndex={0}
                                                            aria-disabled="true"
                                                            aria-label="Acciones no disponibles para tu usuario"
                                                            className="grid size-8 cursor-not-allowed place-items-center rounded-full opacity-45"
                                                        >
                                                            <Ellipsis className="size-4" />
                                                        </span>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        No puedes desactivar tu
                                                        propio usuario.
                                                    </TooltipContent>
                                                </Tooltip>
                                            ) : (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        aria-label={`Acciones de ${user.name}`}
                                                        className="grid size-8 place-items-center rounded-full outline-none hover:bg-surface-2 data-[state=open]:bg-surface-2"
                                                    >
                                                        <Ellipsis className="size-4" />
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent
                                                        align="end"
                                                        className="w-60"
                                                    >
                                                        {user.is_active ? (
                                                            <DropdownMenuItem
                                                                onSelect={() =>
                                                                    setToDeactivate(
                                                                        user,
                                                                    )
                                                                }
                                                                className="font-semibold text-error focus:text-error [&_svg]:!text-error"
                                                            >
                                                                <UserX />{' '}
                                                                Desactivar
                                                                usuario
                                                            </DropdownMenuItem>
                                                        ) : (
                                                            <DropdownMenuItem
                                                                onSelect={() =>
                                                                    toggle(user)
                                                                }
                                                            >
                                                                <UserCheck />{' '}
                                                                Activar usuario
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </div>

            <Sheet
                open={drawer !== null}
                onOpenChange={(open) => !open && setDrawer(null)}
            >
                <SheetContent className="w-full gap-0 p-0 sm:inset-y-4 sm:right-4 sm:h-auto sm:max-w-[500px] sm:rounded-3xl sm:border">
                    <div className="border-b border-border px-6 py-[22px] pr-14">
                        <SheetTitle className="font-display text-xl font-bold">
                            {drawer?.mode === 'edit'
                                ? `Editar a ${drawer.user.name}`
                                : 'Nuevo usuario'}
                        </SheetTitle>
                        <SheetDescription className="mt-[3px] text-sm text-muted-foreground">
                            {drawer?.mode === 'edit'
                                ? 'Cambia sus datos, su rol o su acceso al panel.'
                                : 'Tendrá acceso al panel de TuHogar.'}
                        </SheetDescription>
                    </div>
                    {drawer && (
                        <UserForm
                            key={
                                drawer.mode === 'edit' ? drawer.user.id : 'new'
                            }
                            form={
                                drawer.mode === 'edit'
                                    ? UserController.update.form(drawer.user.id)
                                    : UserController.store.form()
                            }
                            roles={roles}
                            user={
                                drawer.mode === 'edit' ? drawer.user : undefined
                            }
                            submitLabel={
                                drawer.mode === 'edit'
                                    ? 'Guardar cambios'
                                    : 'Crear usuario'
                            }
                            onSuccess={() => setDrawer(null)}
                            footer={(submit) => (
                                <div className="mt-auto flex justify-end gap-2 border-t border-border px-6 py-4">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setDrawer(null)}
                                    >
                                        Cancelar
                                    </Button>
                                    {submit}
                                </div>
                            )}
                        />
                    )}
                </SheetContent>
            </Sheet>

            <ConfirmDialog
                open={toDeactivate !== null}
                onOpenChange={(open) => !open && setToDeactivate(null)}
                icon={<UserX />}
                title={`¿Desactivar a ${toDeactivate?.name ?? ''}?`}
                description="No podrá iniciar sesión en el panel. Sus propiedades, consultas y notas se conservan, y puedes volver a activarlo cuando quieras."
                confirmLabel="Desactivar"
                confirmIcon={<UserX />}
                onConfirm={() => toDeactivate && toggle(toDeactivate)}
            />
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Usuarios', href: UserController.index() },
    ],
};
