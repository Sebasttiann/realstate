import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import PublicLayout from '@/layouts/public-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { prefersReducedMotion } from '@/lib/motion';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name.startsWith('public/'):
                return PublicLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    defaults: {
        // View Transitions al cambiar de página (no en filtros ni acciones que
        // conservan el estado). El navegador las omite si no las soporta.
        visitOptions: (_href, options) => ({
            ...options,
            // <Link> envía viewTransition: false por defecto, así que solo se
            // respeta cuando alguien la pide de forma explícita.
            viewTransition:
                options.viewTransition ||
                ((options.method ?? 'get') === 'get' &&
                    !options.preserveState &&
                    !prefersReducedMotion() &&
                    // Sin foco el navegador puede no pintar y la transición
                    // dejaría la navegación en espera: en ese caso no se anima.
                    document.hasFocus()),
        }),
    },
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#A9472A',
    },
});

// This will set light / dark mode on load...
initializeTheme();
