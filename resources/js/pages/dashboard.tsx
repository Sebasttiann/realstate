import { Head, Link, router, usePage } from '@inertiajs/react';
import { BellRing, UserRoundX } from 'lucide-react';
import InquiryController from '@/actions/App/Http/Controllers/Dashboard/InquiryController';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import StatusBadge from '@/components/status-badge';
import { Isotipo } from '@/components/th/brand-logo';
import KpiCard from '@/components/th/kpi-card';
import ThBadge from '@/components/th/th-badge';
import { WhatsAppDot } from '@/components/th/whatsapp';
import { Button } from '@/components/ui/button';
import { formatLongDate, formatPrice, greeting, timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { Auth } from '@/types';
import type { AdminProperty } from '@/types/models';

type Stats = {
    properties: number;
    published: number;
    available: number;
    sold: number;
    rented: number;
    new_inquiries: number;
    pending_inquiries: number;
};

type DashboardInquiry = {
    id: number;
    name: string;
    phone: string;
    property_title: string;
    property_code: string;
    status: string;
    status_label: string;
    created_at: string;
};

type Props = {
    scope: 'all' | 'mine';
    stats: Stats;
    recentProperties: AdminProperty[];
    recentInquiries: DashboardInquiry[];
    unassigned: { total: number; items: DashboardInquiry[] };
};

type Kpi = { label: string; value: number };

function KpiGroup({
    title,
    kpis,
    columns,
    highlighted = false,
}: {
    title: string;
    kpis: Kpi[];
    columns: string;
    highlighted?: boolean;
}) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-none snap-start flex-col gap-2 lg:flex-auto',
                highlighted ? 'rounded-3xl bg-primary-soft p-2.5' : 'py-2.5',
            )}
        >
            <div
                className={cn(
                    'th-label flex items-center gap-1.5',
                    highlighted ? 'px-1.5 text-primary' : 'px-0.5',
                )}
            >
                {highlighted && <BellRing className="size-[13px]" />}
                {title}
            </div>
            <div className={cn('grid gap-2.5', columns)}>
                {kpis.map((kpi) => (
                    <KpiCard
                        key={kpi.label}
                        label={kpi.label}
                        value={kpi.value}
                        className="w-[132px] lg:w-auto"
                    />
                ))}
            </div>
        </div>
    );
}

function Thumb({ url }: { url?: string | null }) {
    return (
        <div className="th-zoom relative h-[42px] w-14 flex-none overflow-hidden rounded-[10px] bg-surface-2">
            {url ? (
                <img
                    src={url}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                />
            ) : (
                <div className="grid size-full place-items-center">
                    <Isotipo className="size-[18px] opacity-45" />
                </div>
            )}
        </div>
    );
}

export default function Dashboard({
    scope,
    stats,
    recentProperties,
    recentInquiries,
    unassigned,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const mine = scope === 'mine';

    const inventory: Kpi[] = [
        {
            label: mine ? 'Mis propiedades' : 'Propiedades',
            value: stats.properties,
        },
        { label: 'Publicadas', value: stats.published },
        { label: 'Disponibles', value: stats.available },
    ];
    const results: Kpi[] = [
        { label: 'Vendidas', value: stats.sold },
        { label: 'Alquiladas', value: stats.rented },
    ];
    const attention: Kpi[] = [
        {
            label: mine ? 'Mis consultas nuevas' : 'Consultas nuevas',
            value: stats.new_inquiries,
        },
        {
            label: mine ? 'Mis pendientes' : 'Consultas pendientes',
            value: stats.pending_inquiries,
        },
    ];

    const assignToMe = (inquiry: DashboardInquiry) => {
        router.patch(
            InquiryController.update.url(inquiry.id),
            { assigned_to: auth.user.id },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-3.5">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="flex-1">
                        <h1 className="m-0 font-display text-2xl leading-tight font-bold tracking-[-0.01em] sm:text-[26px]">
                            {greeting(auth.user.name)}
                        </h1>
                        <p className="mt-1 text-[15px] text-muted-foreground">
                            {formatLongDate()}
                        </p>
                    </div>
                    {mine && (
                        <ThBadge tone="outline">
                            Vista Asistente · solo lo tuyo
                        </ThBadge>
                    )}
                </div>

                {/* En móvil los KPI forman un carrusel que empieza por Atención. */}
                <div className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,2.5fr)] lg:items-end lg:gap-3.5 lg:overflow-visible lg:px-0">
                    <div className="order-2 lg:order-1">
                        <KpiGroup
                            title="Inventario"
                            kpis={inventory}
                            columns="grid-flow-col lg:grid-flow-row lg:grid-cols-3"
                        />
                    </div>
                    <div className="order-3 lg:order-2">
                        <KpiGroup
                            title="Resultados"
                            kpis={results}
                            columns="grid-flow-col lg:grid-flow-row lg:grid-cols-2"
                        />
                    </div>
                    <div className="order-1 lg:order-3">
                        <KpiGroup
                            title="Atención"
                            kpis={attention}
                            columns="grid-flow-col lg:grid-flow-row lg:grid-cols-2"
                            highlighted
                        />
                    </div>
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                    <section className="th-card flex flex-col overflow-hidden">
                        <div className="flex items-center px-5 pt-[18px] pb-3.5">
                            <h2 className="m-0 flex-1 text-[17px] font-bold">
                                {mine
                                    ? 'Mis últimas consultas'
                                    : 'Últimas consultas'}
                            </h2>
                            <Link
                                href={InquiryController.index()}
                                className="text-[13px] font-semibold text-primary hover:text-primary-hover"
                            >
                                Ver todas
                            </Link>
                        </div>
                        {recentInquiries.length === 0 && (
                            <p className="border-t border-border px-5 py-8 text-center text-sm text-muted-foreground">
                                Aún no hay consultas.
                            </p>
                        )}
                        {recentInquiries.map((inquiry) => (
                            <div
                                key={inquiry.id}
                                className="th-row grid grid-cols-[minmax(0,1fr)_auto_32px] items-center gap-3.5 border-t border-border px-5 py-[11px] text-[13px] sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_124px_32px]"
                            >
                                <Link
                                    href={InquiryController.show.url(
                                        inquiry.id,
                                    )}
                                    className="flex min-w-0 items-center gap-2.5"
                                >
                                    <span
                                        className={cn(
                                            'size-2 flex-none rounded-full',
                                            inquiry.status === 'new'
                                                ? 'bg-info'
                                                : 'bg-transparent',
                                        )}
                                    />
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-semibold">
                                            {inquiry.name}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {timeAgo(inquiry.created_at)}
                                        </span>
                                    </span>
                                </Link>
                                <div className="hidden truncate sm:block">
                                    {inquiry.property_title}
                                </div>
                                <div>
                                    <StatusBadge
                                        status={inquiry.status}
                                        label={inquiry.status_label}
                                    />
                                </div>
                                <WhatsAppDot
                                    phone={inquiry.phone}
                                    message={`Hola ${inquiry.name.split(' ')[0]}, te escribimos de TuHogar. por tu consulta sobre «${inquiry.property_title}» (${inquiry.property_code}).`}
                                />
                            </div>
                        ))}
                    </section>

                    <div className="flex min-h-0 flex-col gap-4">
                        <section className="th-card flex flex-col gap-3 px-[18px] py-4">
                            <div className="flex items-center gap-2.5">
                                <span className="grid size-8 flex-none place-items-center rounded-full bg-warning-bg text-warning">
                                    <UserRoundX className="size-4" />
                                </span>
                                <div className="flex-1">
                                    <div className="font-display text-[15px] font-bold">
                                        Consultas sin responsable
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Asígnalas para que nadie se quede sin
                                        respuesta
                                    </div>
                                </div>
                                <ThBadge tone="warning" dot={false}>
                                    {unassigned.total}
                                </ThBadge>
                            </div>
                            {unassigned.items.length === 0 && (
                                <p className="rounded-[14px] border border-border bg-page px-3 py-2.5 text-sm text-muted-foreground">
                                    Todas las consultas tienen responsable.
                                </p>
                            )}
                            {unassigned.items.map((inquiry) => (
                                <div
                                    key={inquiry.id}
                                    className="flex items-center gap-2.5 rounded-[14px] border border-border bg-page px-3 py-2.5"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-sm font-semibold">
                                            {inquiry.name}
                                        </div>
                                        <div className="truncate text-xs text-muted-foreground">
                                            {inquiry.property_title} ·{' '}
                                            {timeAgo(inquiry.created_at)}
                                        </div>
                                    </div>
                                    {mine ? (
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => assignToMe(inquiry)}
                                        >
                                            Asignarme
                                        </Button>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            asChild
                                        >
                                            <Link
                                                href={InquiryController.show.url(
                                                    inquiry.id,
                                                )}
                                            >
                                                Asignar
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </section>

                        <section className="th-card flex flex-1 flex-col overflow-hidden">
                            <div className="flex items-center px-5 pt-4 pb-3">
                                <h2 className="m-0 flex-1 text-[17px] font-bold">
                                    {mine
                                        ? 'Mis últimas propiedades'
                                        : 'Últimas propiedades'}
                                </h2>
                                <Link
                                    href={PropertyController.index()}
                                    className="text-[13px] font-semibold text-primary hover:text-primary-hover"
                                >
                                    Ver todas
                                </Link>
                            </div>
                            {recentProperties.length === 0 && (
                                <p className="border-t border-border px-5 py-8 text-center text-sm text-muted-foreground">
                                    Aún no hay propiedades.
                                </p>
                            )}
                            {recentProperties.map((property) => (
                                <Link
                                    key={property.id}
                                    href={PropertyController.show.url(
                                        property.id,
                                    )}
                                    className="th-row flex items-center gap-3 border-t border-border px-5 py-2.5 text-[13px]"
                                >
                                    <Thumb url={property.cover_url} />
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate font-semibold">
                                            {property.title}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {property.code}
                                        </div>
                                    </div>
                                    <div className="flex-none text-right">
                                        <div className="font-display text-[13px] font-bold whitespace-nowrap tabular-nums">
                                            {formatPrice(
                                                property.currency_symbol,
                                                property.price,
                                            )}
                                            {property.operation_type ===
                                                'rent' && (
                                                <span className="font-sans text-[11px] font-medium text-muted-foreground">
                                                    /mes
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-[11px] whitespace-nowrap text-muted-foreground">
                                            {property.operation_label}
                                        </div>
                                    </div>
                                    <div className="hidden w-[88px] flex-none justify-end sm:flex">
                                        <StatusBadge
                                            status={property.publication_status}
                                            label={property.publication_label}
                                        />
                                    </div>
                                </Link>
                            ))}
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
