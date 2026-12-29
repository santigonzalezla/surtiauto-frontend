'use client';

import ErrorView from '@/app/components/shared/errorview/ErrorView';

// Error en una pantalla del panel: el menú lateral queda para seguir trabajando en otra
export default function PanelError({error, retry}: {error: Error & {digest?: string}; retry: () => void})
{
    return <ErrorView error={error} onRetry={retry} secondaryAction={{label: 'Ir al dashboard', href: '/admin'}}/>;
}
