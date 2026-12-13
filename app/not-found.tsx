import type {Metadata} from 'next';
import NotFoundView from '@/app/components/store/notfoundview/NotFoundView';
import StoreShell from '@/app/components/store/storeshell/StoreShell';

export const metadata: Metadata = {
    title:  'Página no encontrada',
    robots: {index: false, follow: true},
};

// 404 de URL que no coincide con ninguna ruta: aquí no hay layout de tienda, por eso lleva StoreShell.
// Los notFound() de la tienda usan app/(store)/not-found.tsx
export default function NotFound()
{
    return <StoreShell><NotFoundView/></StoreShell>;
}
