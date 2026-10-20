import { Form, Head } from '@inertiajs/react';
import PropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import PaginationLinks from '@/components/pagination-links';
import PropertyCard from '@/components/property-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import type { Option, Paginated, PublicProperty } from '@/types/models';

type Filters = {
    operation?: string;
    type?: string;
    district?: string;
    min_price?: string;
    max_price?: string;
    bedrooms?: string;
    bathrooms?: string;
};

type Props = {
    properties: Paginated<PublicProperty>;
    filters: Filters;
    heading: string;
    districts: string[];
    operations: Option[];
    propertyTypes: Option[];
};

const COUNT_OPTIONS = ['1', '2', '3', '4', '5'];

export default function PropertiesIndex({
    properties,
    filters,
    heading,
    districts,
    operations,
    propertyTypes,
}: Props) {
    return (
        <>
            <Head title={heading} />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {heading}
                </h1>

                <Form
                    key={JSON.stringify(filters)}
                    {...PropertyController.index.form()}
                    className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <NativeSelect
                        name="operation"
                        aria-label="Operación"
                        defaultValue={filters.operation ?? ''}
                    >
                        <option value="">Venta y alquiler</option>
                        {operations.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </NativeSelect>
                    <NativeSelect
                        name="type"
                        aria-label="Tipo de propiedad"
                        defaultValue={filters.type ?? ''}
                    >
                        <option value="">Todos los tipos</option>
                        {propertyTypes.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </NativeSelect>
                    <NativeSelect
                        name="district"
                        aria-label="Distrito"
                        defaultValue={filters.district ?? ''}
                    >
                        <option value="">Todos los distritos</option>
                        {districts.map((district) => (
                            <option key={district} value={district}>
                                {district}
                            </option>
                        ))}
                    </NativeSelect>
                    <div className="grid grid-cols-2 gap-3">
                        <NativeSelect
                            name="bedrooms"
                            aria-label="Dormitorios"
                            defaultValue={filters.bedrooms ?? ''}
                        >
                            <option value="">Dormitorios</option>
                            {COUNT_OPTIONS.map((count) => (
                                <option key={count} value={count}>
                                    {count}+
                                </option>
                            ))}
                        </NativeSelect>
                        <NativeSelect
                            name="bathrooms"
                            aria-label="Baños"
                            defaultValue={filters.bathrooms ?? ''}
                        >
                            <option value="">Baños</option>
                            {COUNT_OPTIONS.map((count) => (
                                <option key={count} value={count}>
                                    {count}+
                                </option>
                            ))}
                        </NativeSelect>
                    </div>
                    <Input
                        name="min_price"
                        type="number"
                        min={0}
                        aria-label="Precio mínimo"
                        placeholder="Precio mínimo"
                        defaultValue={filters.min_price ?? ''}
                    />
                    <Input
                        name="max_price"
                        type="number"
                        min={0}
                        aria-label="Precio máximo"
                        placeholder="Precio máximo"
                        defaultValue={filters.max_price ?? ''}
                    />
                    <div className="flex gap-2 sm:col-span-2">
                        <Button type="submit" className="flex-1">
                            Filtrar
                        </Button>
                        <Button type="button" variant="outline" asChild>
                            <a href={PropertyController.index.url()}>Limpiar</a>
                        </Button>
                    </div>
                </Form>

                {properties.data.length === 0 ? (
                    <p className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
                        No encontramos propiedades con esos filtros.
                    </p>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {properties.data.map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                            />
                        ))}
                    </div>
                )}

                <PaginationLinks paginator={properties} />
            </div>
        </>
    );
}
