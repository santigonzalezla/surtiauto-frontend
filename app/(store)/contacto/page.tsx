import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {WhatsApp} from '@/app/components/svg';
import Button from '@/app/components/ui/button/Button';
import type {PublicSettings} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {BUSINESS_INFO} from '@/lib/business-info';
import {WHATSAPP_NUMBER} from '@/lib/constants';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {buildWhatsAppLink, formatPhoneForDisplay} from '@/lib/whatsapp.util';

const PATH = '/contacto';

export const metadata = buildPageMetadata(
    'Contacto',
    'Escríbenos por WhatsApp para pedidos, cotizaciones al por mayor y asesoría con referencias de repuestos y llantas.',
    PATH,
);

// Horario y dirección vienen de la configuración del panel; si aún no se cargan, se usan los datos legales
export default async function ContactPage()
{
    const settings  = await apiGet<PublicSettings>('setting', {tags: ['settings']});
    const storeInfo = settings?.storeInfo;

    return (
        <ContentPage path={PATH} title="Contacto" lead="La forma más rápida de hablar con nosotros es WhatsApp: ahí tomamos pedidos, cotizamos y te ayudamos con las referencias.">
            <h2>WhatsApp de ventas</h2>
            <p>{formatPhoneForDisplay(WHATSAPP_NUMBER)}{storeInfo?.schedule && <> · {storeInfo.schedule}</>}</p>
            <div>
                <Button href={buildWhatsAppLink('Hola, quiero hablar con un asesor.')} isExternal size="large" icon={<WhatsApp/>}>
                    Escribir por WhatsApp
                </Button>
            </div>

            <h2>Otros canales</h2>
            <ul>
                <li><strong>Teléfono:</strong> <a href={`tel:+${WHATSAPP_NUMBER}`}>{formatPhoneForDisplay(WHATSAPP_NUMBER)}</a></li>
                <li><strong>Correo:</strong> {BUSINESS_INFO.email}</li>
                <li><strong>Dirección:</strong> {storeInfo?.address ?? BUSINESS_INFO.address}, {storeInfo?.city ?? BUSINESS_INFO.city}</li>
            </ul>

            <h2>Datos del comercio</h2>
            <p>{BUSINESS_INFO.legalName} · NIT {BUSINESS_INFO.taxId}</p>
        </ContentPage>
    );
}
