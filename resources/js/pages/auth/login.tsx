import { Form, Head } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Iniciar sesión" />

            {status && (
                <div className="rounded-xl bg-success-bg px-3.5 py-3 text-sm font-medium text-success">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-[18px]"
            >
                {({ processing, errors }) => {
                    const error = errors.email ?? errors.password;

                    return (
                        <>
                            {error && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-2.5 rounded-xl bg-error-bg px-3.5 py-3 text-sm leading-snug font-medium text-error"
                                >
                                    <CircleAlert className="mt-px size-[18px] flex-none" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="email" className="th-label">
                                    Correo
                                </label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="nombre@tuhogar.pe"
                                    aria-invalid={!!error}
                                    className={cn('h-12')}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="password" className="th-label">
                                    Contraseña
                                </label>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Tu contraseña"
                                    aria-invalid={!!error}
                                    className="h-12"
                                />
                            </div>

                            <div className="flex items-center gap-2.5 text-sm font-medium">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                    className="size-5 rounded-md"
                                />
                                <label htmlFor="remember" className="flex-1">
                                    Recordarme
                                </label>
                                {canResetPassword && (
                                    <a
                                        href={request().url}
                                        className="font-semibold text-primary no-underline hover:text-primary-hover"
                                        tabIndex={5}
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </a>
                                )}
                            </div>

                            <Button
                                type="submit"
                                size="lg"
                                className="w-full"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Ingresar
                            </Button>
                        </>
                    );
                }}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Inicia sesión',
    description: 'Accede al panel de tu inmobiliaria.',
};
