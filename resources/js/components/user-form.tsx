import { Form } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import FormField from '@/components/form-field';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { Option, StaffUser } from '@/types/models';

type Props = {
    form: {
        action: string;
        method: 'get' | 'post' | 'put' | 'patch' | 'delete';
    };
    roles: Option[];
    user?: StaffUser;
    submitLabel: string;
    onSuccess?: () => void;
    footer?: (submit: ReactNode) => ReactNode;
};

const ROLE_HELP: Record<string, string> = {
    admin: 'Acceso total: propiedades, consultas, directorio y usuarios.',
    assistant: 'Gestiona propiedades, consultas y directorio. No ve Usuarios.',
};

/** Campos de usuario del panel: nombre, correo, rol, estado y contraseña. */
export default function UserForm({
    form,
    roles,
    user,
    submitLabel,
    onSuccess,
    footer,
}: Props) {
    const [active, setActive] = useState(user?.is_active ?? true);

    return (
        <Form
            {...form}
            options={{ preserveScroll: true, preserveState: true }}
            onSuccess={onSuccess}
            className="flex min-h-0 flex-1 flex-col"
        >
            {({ processing, errors }) => {
                const submit = (
                    <Button
                        type="submit"
                        disabled={processing}
                        data-test="save-user"
                    >
                        {processing && <Spinner />}
                        {submitLabel}
                    </Button>
                );

                return (
                    <>
                        <div
                            className={cn(
                                'flex flex-col gap-3.5',
                                footer &&
                                    'min-h-0 flex-1 overflow-y-auto px-6 py-[18px]',
                            )}
                        >
                            <FormField
                                label="Nombre completo"
                                htmlFor="user-name"
                                error={errors.name}
                            >
                                <Input
                                    id="user-name"
                                    name="name"
                                    required
                                    defaultValue={user?.name}
                                    aria-invalid={!!errors.name}
                                />
                            </FormField>
                            <FormField
                                label="Correo"
                                htmlFor="user-email"
                                error={errors.email}
                                hint="Será su usuario para iniciar sesión."
                            >
                                <Input
                                    id="user-email"
                                    name="email"
                                    type="email"
                                    required
                                    defaultValue={user?.email}
                                    aria-invalid={!!errors.email}
                                />
                            </FormField>

                            <div className="flex flex-col gap-2">
                                <span className="th-label">Rol</span>
                                {roles.map((role) => (
                                    <label
                                        key={role.value}
                                        className="flex cursor-pointer gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 transition-colors has-[:checked]:border-[1.5px] has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:focus-visible]:shadow-[var(--th-focus-ring)]"
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value={role.value}
                                            defaultChecked={
                                                (user?.role ?? 'assistant') ===
                                                role.value
                                            }
                                            className="peer sr-only"
                                        />
                                        <span className="mt-0.5 size-[18px] flex-none rounded-full border-[1.5px] border-stone-400 bg-surface peer-checked:border-[5px] peer-checked:border-primary" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[15px] font-semibold">
                                                {role.label}
                                            </span>
                                            <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
                                                {ROLE_HELP[role.value]}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                                {errors.role && (
                                    <span className="text-xs font-medium text-error">
                                        {errors.role}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-3 rounded-2xl border border-border px-4 py-3.5">
                                <div className="flex-1">
                                    <div className="text-[15px] font-semibold">
                                        Usuario activo
                                    </div>
                                    <div className="text-[13px] text-muted-foreground">
                                        Si lo desactivas, no podrá iniciar
                                        sesión.
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={active}
                                    aria-label="Usuario activo"
                                    onClick={() => setActive((value) => !value)}
                                    className={cn(
                                        'relative h-[26px] w-11 flex-none rounded-full transition-colors',
                                        active ? 'bg-success' : 'bg-stone-300',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'absolute top-[3px] size-5 rounded-full bg-surface shadow-[var(--th-shadow-sm)] transition-[left]',
                                            active
                                                ? 'left-[21px]'
                                                : 'left-[3px]',
                                        )}
                                    />
                                </button>
                                <input
                                    type="hidden"
                                    name="is_active"
                                    value={active ? '1' : '0'}
                                />
                            </div>
                            {errors.is_active && (
                                <span className="text-xs font-medium text-error">
                                    {errors.is_active}
                                </span>
                            )}

                            <FormField
                                label={
                                    user
                                        ? 'Nueva contraseña'
                                        : 'Contraseña temporal'
                                }
                                htmlFor="user-password"
                                error={errors.password}
                                hint={
                                    user
                                        ? 'Déjala en blanco para conservar la actual.'
                                        : 'Compártela por un canal seguro; podrá cambiarla en Mi cuenta.'
                                }
                            >
                                <PasswordInput
                                    id="user-password"
                                    name="password"
                                    autoComplete="new-password"
                                    required={!user}
                                    aria-invalid={!!errors.password}
                                />
                            </FormField>
                        </div>

                        {footer ? (
                            footer(submit)
                        ) : (
                            <div className="mt-6 flex justify-end">
                                {submit}
                            </div>
                        )}
                    </>
                );
            }}
        </Form>
    );
}
