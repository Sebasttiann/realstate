import { Head } from '@inertiajs/react';

export default function About() {
    return (
        <>
            <Head title="Nosotros" />
            <div className="mx-auto max-w-3xl space-y-6 px-4 py-14">
                <h1 className="text-3xl font-bold tracking-tight">Nosotros</h1>
                <p className="text-muted-foreground">
                    TuHogar. es una inmobiliaria con una amplia cartera de
                    propiedades en venta y alquiler. Nuestro objetivo es
                    acompañarte en cada etapa: desde la búsqueda hasta la firma.
                </p>
                <p className="text-muted-foreground">
                    Cada propiedad publicada en este portal es gestionada por
                    nuestro equipo, que responde tus consultas de forma directa
                    y personalizada.
                </p>
            </div>
        </>
    );
}
