import ThShell from '@/layouts/app/th-shell';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    return <ThShell breadcrumbs={breadcrumbs}>{children}</ThShell>;
}
