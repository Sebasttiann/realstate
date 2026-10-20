import { Head, Link } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import PropertyController from '@/actions/App/Http/Controllers/Public/PropertyController';
import { Button } from '@/components/ui/button';

export default function Contact() {
    return (
        <>
            <Head title="Contacto" />
            <div className="mx-auto max-w-3xl space-y-8 px-4 py-14">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Contacto
                    </h1>
                    <p className="text-muted-foreground">
                        ¿Te interesa una propiedad? Ábrela desde el catálogo y
                        envíanos tu consulta desde su ficha: así sabremos
                        exactamente cuál te interesa.
                    </p>
                </div>

                <ul className="space-y-3 text-sm">
                    <li className="flex items-center gap-3">
                        <MapPin className="size-4 text-muted-foreground" />{' '}
                        Lima, Perú
                    </li>
                    <li className="flex items-center gap-3">
                        <Phone className="size-4 text-muted-foreground" /> +51
                        999 999 999
                    </li>
                    <li className="flex items-center gap-3">
                        <Mail className="size-4 text-muted-foreground" />{' '}
                        contacto@tuhogar.pe
                    </li>
                </ul>

                <Button asChild>
                    <Link href={PropertyController.index()}>
                        Ver propiedades
                    </Link>
                </Button>
            </div>
        </>
    );
}
