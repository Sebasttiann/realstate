import { Head, Link } from '@inertiajs/react';
import { Form } from '@inertiajs/react';
import PropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import PropertyCard from '@/components/property-card';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';
import type { Option, PublicProperty } from '@/types/models';

type Props = {
    featured: PublicProperty[];
    propertyTypes: Option[];
};

export default function Home({ featured, propertyTypes }: Props) {
    return (
        <>
            <Head title="Inicio" />

            <section className="bg-gradient-to-b from-muted/60 to-background">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
                    <div className="max-w-2xl space-y-4">
                        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                            Encuentra el inmueble ideal para ti
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Departamentos, casas, terrenos y locales en venta y
                            alquiler. Consulta directamente con nuestro equipo.
                        </p>
                    </div>

                    <Form
                        {...PropertyController.index.form()}
                        className="mt-8 grid gap-3 rounded-xl border bg-background p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
                    >
                        <NativeSelect
                            name="operation"
                            aria-label="Operación"
                            defaultValue=""
                        >
                            <option value="">Venta o alquiler</option>
                            <option value="sale">Venta</option>
                            <option value="rent">Alquiler</option>
                        </NativeSelect>
                        <NativeSelect
                            name="type"
                            aria-label="Tipo de propiedad"
                            defaultValue=""
                        >
                            <option value="">Todos los tipos</option>
                            {propertyTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </NativeSelect>
                        <input
                            name="district"
                            aria-label="Distrito"
                            placeholder="Distrito"
                            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        />
                        <Button type="submit">Buscar propiedades</Button>
                    </Form>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-12">
                <div className="mb-6 flex items-end justify-between gap-4">
                    <h2 className="text-2xl font-semibold">
                        Propiedades destacadas
                    </h2>
                    <Link
                        href={PropertyController.index()}
                        className="text-sm font-medium underline-offset-4 hover:underline"
                    >
                        Ver todas
                    </Link>
                </div>

                {featured.length === 0 ? (
                    <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
                        Pronto publicaremos nuevas propiedades.
                    </p>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {featured.map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                            />
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}
