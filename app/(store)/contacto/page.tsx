import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {WhatsApp} from '@/app/components/svg';
import Button from '@/app/components/ui/button/Button';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {getStoreSettings} from '@/lib/store-settings';
import {describeSchedule} from '@/lib/store-settings.util';
import {buildWhatsAppLink, formatPhoneForDisplay} from '@/lib/whatsapp.util';

const PATH = '/contacto';

export const metadata = buildPageMetadata(
    'Contacto',
    'Escríbenos por WhatsApp para pedidos, cotizaciones al por mayor y asesoría con referencias de repuestos y llantas.',
    PATH,
);

// Número, horario y datos del comercio vienen de la configuración del panel
export default async function ContactPage()
{
    const {business, whatsapp} = await getStoreSettings();

    return (
        <ContentPage path={PATH} title="Contacto" lead="La forma más rápida de hablar con nosotros es WhatsApp: ahí tomamos pedidos, cotizamos y te ayudamos con las referencias.">
            <h2>WhatsApp de ventas</h2>
            <p>{formatPhoneForDisplay(whatsapp.number)} · {describeSchedule(whatsapp.schedule)}</p>
            <div>
                <Button href={buildWhatsAppLink(whatsapp.number, 'Hola, quiero hablar con un asesor.')} isExternal size="large" icon={<WhatsApp/>}>
                    Escribir por WhatsApp
                </Button>
            </div>

            <h2>Otros canales</h2>
            <ul>
                <li><strong>Teléfono:</strong> <a href={`tel:+${whatsapp.number}`}>{formatPhoneForDisplay(whatsapp.number)}</a></li>
                <li><strong>Correo:</strong> {business.email}</li>
                <li><strong>Dirección:</strong> {business.address}, {business.city}</li>
            </ul>

            <h2>Datos del comercio</h2>
            <p>{business.legalName} · NIT {business.taxId}</p>
        </ContentPage>
    );
}
