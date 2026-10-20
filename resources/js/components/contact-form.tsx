import { Form, Link } from '@inertiajs/react';
import { Check, CircleAlert } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import FormField from '@/components/form-field';
import { Segmented } from '@/components/th/chip';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { ContactDetail, ContactOptions } from '@/types/models';

type Props = {
    form: {
        action: string;
        method: 'get' | 'post' | 'put' | 'patch' | 'delete';
    };
    options: ContactOptions;
    staff: { id: number; name: string }[];
    contact?: ContactDetail;
    defaultType?: string;
    submitLabel: string;
    cancelHref: string;
    aside?: ReactNode;
};

/** Orígenes frecuentes; el campo sigue aceptando texto libre. */
const ORIGINS = [
    'Portal web',
    'Referido',
    'Redes sociales',
    'Feria',
    'WhatsApp',
];

function Card({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="th-card flex flex-col gap-[18px] p-6">
            <h2 className="m-0 text-[17px] font-bold">{title}</h2>
            {children}
        </section>
    );
}

function chip(active: boolean) {
    return cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-[7px] text-sm font-semibold transition-colors',
        active
            ? 'border-transparent bg-primary-soft text-primary'
            : 'border-border bg-surface text-foreground hover:bg-surface-2',
    );
}

export default function ContactForm({
    form,
    options,
    staff,
    contact,
    defaultType = 'client',
    submitLabel,
    cancelHref,
    aside,
}: Props) {
    const [type, setType] = useState(contact?.type ?? defaultType);
    const [status, setStatus] = useState(contact?.status ?? 'active');
    const [source, setSource] = useState(contact?.source ?? '');
    const hasProfessionalData = type === 'supplier' || type === 'broker';

    return (
        <Form
            {...form}
            options={{ preserveScroll: true }}
            className={cn(
                'grid grid-cols-[minmax(0,1fr)] items-start gap-5',
                aside && 'xl:grid-cols-[minmax(0,1fr)_380px]',
            )}
        >
            {({ processing, errors, isDirty }) => (
                <>
                    <div className="flex min-w-0 flex-col gap-4">
                        <Card title="Clasificación">
                            <div className="flex flex-col gap-2">
                                <span className="th-label">Tipo</span>
                                <div
                                    className="flex flex-wrap gap-2"
                                    role="radiogroup"
                                    aria-label="Tipo de contacto"
                                >
                                    {options.types.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={type === option.value}
                                            onClick={() =>
                                                setType(option.value)
                                            }
                                            className={chip(
                                                type === option.value,
                                            )}
                                        >
                                            {type === option.value && (
                                                <Check className="size-3.5" />
                                            )}
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                                <input type="hidden" name="type" value={type} />
                                {errors.type && (
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-error">
                                        <CircleAlert className="size-3.5" />
                                        {errors.type}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <span className="th-label">Estado</span>
                                <Segmented
                                    value={status}
                                    onChange={setStatus}
                                    options={options.statuses.map((option) => ({
                                        value: option.value,
                                        label: (
                                            <>
                                                {option.value === 'active' &&
                                                    status === 'active' && (
                                                        <span className="size-1.5 rounded-full bg-success" />
                                                    )}
                                                {option.label}
                                            </>
                                        ),
                                    }))}
                                />
                                <input
                                    type="hidden"
                                    name="status"
                                    value={status}
                                />
                            </div>
                        </Card>

                        <Card title="Datos generales">
                            <div className="grid items-start gap-4 sm:grid-cols-2">
                                <FormField
                                    label="Nombre completo"
                                    htmlFor="name"
                                    error={errors.name}
                                    className="sm:col-span-2"
                                >
                                    <Input
                                        id="name"
                                        name="name"
                                        required
                                        defaultValue={contact?.name}
                                        aria-invalid={!!errors.name}
                                    />
                                </FormField>
                                <FormField
                                    label="Empresa"
                                    htmlFor="company_name"
                                    error={errors.company_name}
                                >
                                    <Input
                                        id="company_name"
                                        name="company_name"
                                        defaultValue={
                                            contact?.company_name ?? ''
                                        }
                                    />
                                </FormField>
                                <div className="grid grid-cols-[130px_minmax(0,1fr)] items-start gap-2.5">
                                    <FormField
                                        label="Tipo de doc."
                                        htmlFor="document_type"
                                        error={errors.document_type}
                                    >
                                        <NativeSelect
                                            id="document_type"
                                            name="document_type"
                                            defaultValue={
                                                contact?.document_type ?? ''
                                            }
                                        >
                                            <option value="">—</option>
                                            {options.document_types.map(
                                                (option) => (
                                                    <option
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </option>
                                                ),
                                            )}
                                        </NativeSelect>
                                    </FormField>
                                    <FormField
                                        label="Número de documento"
                                        htmlFor="document_number"
                                        error={errors.document_number}
                                    >
                                        <Input
                                            id="document_number"
                                            name="document_number"
                                            defaultValue={
                                                contact?.document_number ?? ''
                                            }
                                            aria-invalid={
                                                !!errors.document_number
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField
                                    label="Teléfono"
                                    htmlFor="phone"
                                    error={errors.phone}
                                >
                                    <Input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        placeholder="987 654 321"
                                        defaultValue={contact?.phone ?? ''}
                                        aria-invalid={!!errors.phone}
                                    />
                                </FormField>
                                <FormField
                                    label="Teléfono secundario"
                                    htmlFor="secondary_phone"
                                    error={errors.secondary_phone}
                                >
                                    <Input
                                        id="secondary_phone"
                                        name="secondary_phone"
                                        type="tel"
                                        defaultValue={
                                            contact?.secondary_phone ?? ''
                                        }
                                    />
                                </FormField>
                                <FormField
                                    label="Correo"
                                    htmlFor="email"
                                    error={errors.email}
                                    className="sm:col-span-2"
                                >
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        defaultValue={contact?.email ?? ''}
                                        aria-invalid={!!errors.email}
                                    />
                                </FormField>
                                <FormField
                                    label="Dirección"
                                    htmlFor="address"
                                    error={errors.address}
                                >
                                    <Input
                                        id="address"
                                        name="address"
                                        defaultValue={contact?.address ?? ''}
                                    />
                                </FormField>
                                <FormField
                                    label="Distrito"
                                    htmlFor="district"
                                    error={errors.district}
                                >
                                    <Input
                                        id="district"
                                        name="district"
                                        defaultValue={contact?.district ?? ''}
                                    />
                                </FormField>
                            </div>
                        </Card>

                        <Card title="Seguimiento">
                            {hasProfessionalData && (
                                <FormField
                                    label={
                                        type === 'supplier'
                                            ? 'Rubro del proveedor'
                                            : 'Especialidad o zona'
                                    }
                                    htmlFor="specialty"
                                    error={errors.specialty}
                                    hint="Ej.: notaría, tasación, fotografía, mantenimiento."
                                >
                                    <Input
                                        id="specialty"
                                        name="specialty"
                                        defaultValue={contact?.specialty ?? ''}
                                    />
                                </FormField>
                            )}
                            <div className="flex flex-col gap-2">
                                <span className="th-label">Origen</span>
                                <div className="flex flex-wrap gap-2">
                                    {ORIGINS.map((origin) => (
                                        <button
                                            key={origin}
                                            type="button"
                                            aria-pressed={source === origin}
                                            onClick={() =>
                                                setSource(
                                                    source === origin
                                                        ? ''
                                                        : origin,
                                                )
                                            }
                                            className={chip(source === origin)}
                                        >
                                            {origin}
                                        </button>
                                    ))}
                                </div>
                                <Input
                                    name="source"
                                    value={source}
                                    onChange={(event) =>
                                        setSource(event.target.value)
                                    }
                                    placeholder="U otro origen: feria inmobiliaria, volante, cartel…"
                                    aria-label="Origen del contacto"
                                />
                                {errors.source && (
                                    <span className="text-xs font-medium text-error">
                                        {errors.source}
                                    </span>
                                )}
                            </div>
                            <FormField
                                label="Responsable"
                                htmlFor="assigned_to"
                                error={errors.assigned_to}
                                className="sm:max-w-sm"
                            >
                                <NativeSelect
                                    id="assigned_to"
                                    name="assigned_to"
                                    defaultValue={
                                        contact?.assigned_to?.toString() ?? ''
                                    }
                                >
                                    <option value="">Sin asignar</option>
                                    {staff.map((member) => (
                                        <option
                                            key={member.id}
                                            value={member.id}
                                        >
                                            {member.name}
                                        </option>
                                    ))}
                                </NativeSelect>
                            </FormField>
                            <FormField
                                label="Notas"
                                htmlFor="notes"
                                error={errors.notes}
                            >
                                <Textarea
                                    id="notes"
                                    name="notes"
                                    rows={4}
                                    defaultValue={contact?.notes ?? ''}
                                />
                            </FormField>
                        </Card>

                        <div
                            data-th-savebar
                            className="sticky bottom-24 z-[6] flex flex-wrap items-center gap-2.5 rounded-[20px] border border-border bg-surface py-3 pr-3.5 pl-[22px] shadow-[var(--th-shadow-md)] lg:bottom-0"
                        >
                            <span className="flex flex-1 items-center gap-2 text-[13px] font-medium text-muted-foreground">
                                {Object.keys(errors).length > 0 ? (
                                    <>
                                        <CircleAlert className="size-[15px] text-error" />
                                        <span className="font-semibold text-error">
                                            Revisa los campos marcados.
                                        </span>
                                    </>
                                ) : isDirty ? (
                                    'Tienes cambios sin guardar.'
                                ) : contact ? (
                                    'Sin cambios pendientes.'
                                ) : (
                                    'Necesita al menos un teléfono o un correo.'
                                )}
                            </span>
                            <Button variant="ghost" asChild>
                                <Link href={cancelHref}>Descartar</Link>
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="save-contact"
                            >
                                {processing && <Spinner />}
                                {submitLabel}
                            </Button>
                        </div>
                    </div>

                    {aside && (
                        <aside className="flex flex-col gap-4 xl:sticky xl:top-0">
                            {aside}
                        </aside>
                    )}
                </>
            )}
        </Form>
    );
}
