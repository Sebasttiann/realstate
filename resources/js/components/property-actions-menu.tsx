import { Link, router, usePage } from '@inertiajs/react';
import { Ellipsis, Eye, EyeOff, Globe, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import PropertyController from '@/actions/App/Http/Controllers/Dashboard/PropertyController';
import PublicPropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import ConfirmDialog from '@/components/th/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Auth } from '@/types';
import type { AdminProperty } from '@/types/models';

/** Menú «⋯» de una propiedad: ver, editar, publicar y eliminar (admin). */
export default function PropertyActionsMenu({
    property,
    className,
}: {
    property: AdminProperty;
    className?: string;
}) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [confirmOpen, setConfirmOpen] = useState(false);
    const isPublished = property.publication_status === 'published';

    const togglePublication = () => {
        router.patch(
            PropertyController.publish.url(property.id),
            {},
            { preserveScroll: true },
        );
    };

    const remove = () => {
        router.delete(PropertyController.destroy.url(property.id), {
            preserveScroll: true,
            onFinish: () => setConfirmOpen(false),
        });
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label={`Acciones de ${property.code}`}
                    className={cn(
                        'grid size-[34px] place-items-center rounded-full text-foreground outline-none hover:bg-surface-2 data-[state=open]:bg-surface-2',
                        className,
                    )}
                >
                    <Ellipsis className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[230px]">
                    <DropdownMenuItem asChild>
                        <Link href={PropertyController.show.url(property.id)}>
                            <Eye /> Ver
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href={PropertyController.edit.url(property.id)}>
                            <Pencil /> Editar
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={togglePublication}>
                        {isPublished ? <EyeOff /> : <Globe />}
                        {isPublished ? 'Despublicar' : 'Publicar'}
                    </DropdownMenuItem>
                    {isPublished && (
                        <DropdownMenuItem asChild>
                            <a
                                href={PublicPropertyController.show.url(
                                    property.slug,
                                )}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <Globe /> Ver en el portal
                            </a>
                        </DropdownMenuItem>
                    )}
                    {auth.user.role === 'admin' && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onSelect={() => setConfirmOpen(true)}
                                className="font-semibold text-error focus:text-error [&_svg]:!text-error"
                            >
                                <Trash2 /> Eliminar propiedad
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                icon={<Trash2 />}
                title={`¿Eliminar ${property.title}?`}
                description="Dejará de mostrarse en el portal y en el listado. Sus consultas se conservan."
                confirmLabel="Eliminar"
                confirmIcon={<Trash2 />}
                onConfirm={remove}
            />
        </>
    );
}
