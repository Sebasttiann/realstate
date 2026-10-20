import { router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, ImageUp, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ChangeEvent } from 'react';
import PropertyImageController from '@/actions/App/Http/Controllers/Dashboard/PropertyImageController';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { PropertyImage } from '@/types/models';

const MAX_PHOTOS = 20;

/**
 * Gestor de fotos de una propiedad existente. No usa <form>: sube con
 * router.post para poder vivir dentro del formulario de la propiedad
 * (nunca anidar un <form> dentro de otro).
 */
export default function PropertyImageManager({
    propertyId,
    images,
}: {
    propertyId: number;
    images: PropertyImage[];
}) {
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errors, setErrors] = useState<string[]>([]);

    const upload = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? []);
        event.target.value = '';

        if (files.length === 0) {
            return;
        }

        router.post(
            PropertyImageController.store.url(propertyId),
            { images: files },
            {
                forceFormData: true,
                preserveScroll: true,
                preserveState: true,
                onStart: () => {
                    setUploading(true);
                    setErrors([]);
                },
                onProgress: (state) =>
                    setProgress(Math.round(state?.percentage ?? 0)),
                onError: (bag) => setErrors(Object.values(bag)),
                onFinish: () => {
                    setUploading(false);
                    setProgress(0);
                },
            },
        );
    };

    const move = (index: number, direction: -1 | 1) => {
        const target = index + direction;

        if (target < 0 || target >= images.length) {
            return;
        }

        const ids = images.map((image) => image.id);
        [ids[index], ids[target]] = [ids[target], ids[index]];

        router.put(
            PropertyImageController.reorder.url(propertyId),
            { order: ids },
            { preserveScroll: true, preserveState: true },
        );
    };

    const setCover = (image: PropertyImage) => {
        router.patch(
            PropertyImageController.update.url({
                property: propertyId,
                image: image.id,
            }),
            { is_cover: true },
            { preserveScroll: true, preserveState: true },
        );
    };

    const saveAlt = (image: PropertyImage, value: string) => {
        if (value === (image.alt_text ?? '')) {
            return;
        }

        router.patch(
            PropertyImageController.update.url({
                property: propertyId,
                image: image.id,
            }),
            { alt_text: value },
            { preserveScroll: true, preserveState: true },
        );
    };

    const remove = (image: PropertyImage) => {
        router.delete(
            PropertyImageController.destroy.url({
                property: propertyId,
                image: image.id,
            }),
            {
                preserveScroll: true,
                preserveState: true,
                onBefore: () => window.confirm('¿Eliminar esta foto?'),
            },
        );
    };

    const iconButton =
        'grid size-7 place-items-center rounded-lg bg-surface text-muted-foreground shadow-[var(--th-shadow-sm)] hover:text-foreground disabled:opacity-40';

    return (
        <div className="flex flex-col gap-3">
            <label
                className={cn(
                    'flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] border-dashed border-stone-300 bg-page p-5 transition-colors hover:border-primary',
                    uploading && 'pointer-events-none opacity-70',
                )}
            >
                <span className="grid size-11 flex-none place-items-center rounded-full bg-surface text-foreground">
                    {uploading ? <Spinner /> : <ImageUp className="size-5" />}
                </span>
                <span className="flex-1">
                    <span className="block text-[15px] font-semibold">
                        {uploading ? (
                            `Subiendo ${progress}%`
                        ) : (
                            <>
                                Arrastra fotos aquí o{' '}
                                <span className="text-primary">
                                    selecciona archivos
                                </span>
                            </>
                        )}
                    </span>
                    <span className="block text-[13px] text-muted-foreground">
                        JPG, PNG o WebP hasta 5 MB · la primera es la portada
                    </span>
                </span>
                <span className="hidden text-[13px] font-semibold text-muted-foreground sm:block">
                    {images.length} de {MAX_PHOTOS}
                </span>
                <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={upload}
                    className="sr-only"
                    aria-label="Subir fotos"
                />
            </label>

            {errors.length > 0 && (
                <ul className="m-0 list-none p-0 text-xs font-medium text-error">
                    {errors.map((error) => (
                        <li key={error}>{error}</li>
                    ))}
                </ul>
            )}

            {images.length === 0 ? (
                <p className="m-0 text-sm text-muted-foreground">
                    Aún no hay fotos. Sube al menos una para poder publicar la
                    propiedad.
                </p>
            ) : (
                <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 lg:grid-cols-6">
                    {images.map((image, index) => (
                        <li key={image.id} className="flex flex-col gap-1.5">
                            <div
                                className={cn(
                                    'group relative aspect-[4/3] overflow-hidden rounded-[12px] bg-surface-2',
                                    image.is_cover &&
                                        'ring-2 ring-primary ring-offset-2 ring-offset-surface',
                                )}
                            >
                                <img
                                    src={image.url}
                                    alt={image.alt_text ?? ''}
                                    loading="lazy"
                                    className="size-full object-cover"
                                />
                                {image.is_cover && (
                                    <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-foreground px-2 py-0.5 text-[11px] font-bold text-surface">
                                        <Star className="size-[11px]" />
                                        Portada
                                    </span>
                                )}
                                <div className="absolute top-1.5 right-1.5 left-1.5 flex gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                                    <button
                                        type="button"
                                        className={iconButton}
                                        aria-label="Mover antes"
                                        disabled={index === 0}
                                        onClick={() => move(index, -1)}
                                    >
                                        <ArrowLeft className="size-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        className={iconButton}
                                        aria-label="Mover después"
                                        disabled={index === images.length - 1}
                                        onClick={() => move(index, 1)}
                                    >
                                        <ArrowRight className="size-3.5" />
                                    </button>
                                    {!image.is_cover && (
                                        <button
                                            type="button"
                                            className={iconButton}
                                            aria-label="Usar como portada"
                                            title="Usar como portada"
                                            onClick={() => setCover(image)}
                                        >
                                            <Star className="size-3.5" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className={cn(
                                            iconButton,
                                            'ml-auto text-error hover:text-error',
                                        )}
                                        aria-label="Eliminar foto"
                                        onClick={() => remove(image)}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </button>
                                </div>
                            </div>
                            <input
                                aria-label="Texto alternativo"
                                placeholder="Texto alternativo"
                                defaultValue={image.alt_text ?? ''}
                                onBlur={(event) =>
                                    saveAlt(image, event.target.value)
                                }
                                onKeyDown={(event) => {
                                    // Enter guarda el texto sin enviar el formulario de la propiedad.
                                    if (event.key === 'Enter') {
                                        event.preventDefault();
                                        event.currentTarget.blur();
                                    }
                                }}
                                className="h-8 w-full rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
                            />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
