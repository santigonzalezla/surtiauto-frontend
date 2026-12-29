'use client';

import ErrorView from '@/app/components/shared/errorview/ErrorView';
import {WhatsApp} from '@/app/components/svg';
import {useStoreSettings} from '@/context/StoreSettingsContext';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';

// Error al pintar una página de la tienda: el encabezado, el carrito y el pie siguen funcionando
export default function StoreError({error, retry}: {error: Error & {digest?: string}; retry: () => void})
{
    const {whatsapp} = useStoreSettings();
    const helpLink   = buildWhatsAppLink(whatsapp.number, `Hola, la tienda me mostró un error${error.digest ? ` (ref. ${error.digest})` : ''}. ¿Me ayudas?`);

    return <ErrorView error={error} onRetry={retry} secondaryAction={{label: 'Escríbenos por WhatsApp', href: helpLink, isExternal: true, icon: <WhatsApp/>}}/>;
}
