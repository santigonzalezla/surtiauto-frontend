import type {Metadata} from 'next';
import ActivateAccountForm from './ActivateAccountForm';

export const metadata: Metadata = {
    title:    'Activa tu acceso al panel',
    robots:   {index: false, follow: false},
    referrer: 'no-referrer',   // el enlace trae el token: que no viaje a ningún otro sitio
};

interface ActivatePageProps
{
    searchParams: Promise<{token?: string | string[]}>;
}

// Destino del enlace de invitación (/admin/activar?token=…): la persona elige su contraseña y entra
export default async function ActivatePage({searchParams}: ActivatePageProps)
{
    const {token} = await searchParams;
    return <ActivateAccountForm token={typeof token === 'string' ? token : null}/>;
}
