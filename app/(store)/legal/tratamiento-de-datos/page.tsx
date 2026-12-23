import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {LEGAL_UPDATED_AT} from '@/lib/business-info';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {getStoreSettings} from '@/lib/store-settings';
import {formatPhoneForDisplay} from '@/lib/whatsapp.util';

const PATH = '/legal/tratamiento-de-datos';

export const metadata = buildPageMetadata(
    'Política de tratamiento de datos',
    'Cómo recolectamos, usamos y protegemos tus datos personales en Surtiauto, y cómo ejercer tus derechos (Ley 1581 de 2012).',
    PATH,
);

// Borrador con el contenido mínimo del Decreto 1377 de 2013 (art. 13): lo valida el abogado del cliente
export default async function DataPolicyPage()
{
    const {business, whatsapp} = await getStoreSettings();

    return (
        <ContentPage path={PATH} title="Política de tratamiento de datos" lead="Te contamos qué datos tuyos tratamos, para qué, y cómo puedes conocerlos, corregirlos o pedir que los borremos, según la Ley 1581 de 2012." updatedAt={LEGAL_UPDATED_AT}>
            <h2>1. Responsable</h2>
            <p><strong>{business.legalName}</strong>, NIT {business.taxId}, domicilio en {business.address}, {business.city}. Teléfono {formatPhoneForDisplay(whatsapp.number)}. Correo para datos personales: {business.privacyEmail}.</p>

            <h2>2. Qué datos tratamos</h2>
            <ul>
                <li><strong>De tus pedidos:</strong> los productos, cantidades y la nota que escribes, y tu nombre y número de WhatsApp cuando nos escribes.</li>
                <li><strong>De navegación:</strong> datos técnicos como el tipo de dispositivo y las páginas que visitas. Las cookies de medición solo se activan si las aceptas.</li>
                <li><strong>De tus preferencias de cookies:</strong> qué aceptaste y cuándo, como prueba de tu autorización.</li>
            </ul>
            <p>No recolectamos datos sensibles ni datos de niñas, niños o adolescentes.</p>

            <h2>3. Para qué los usamos</h2>
            <ul>
                <li>Atender y confirmar tus pedidos, coordinar el envío, el pago y la facturación.</li>
                <li>Responder preguntas, garantías, retractos y reclamos.</li>
                <li>Medir cómo se usa la tienda para mejorarla, si aceptaste las cookies de medición.</li>
                <li>Enviarte ofertas, solo si nos autorizas de forma expresa.</li>
                <li>Cumplir obligaciones legales, contables y tributarias.</li>
            </ul>

            <h2>4. Tus derechos</h2>
            <ul>
                <li>Conocer, actualizar y corregir tus datos.</li>
                <li>Pedir prueba de la autorización que nos diste.</li>
                <li>Saber cómo hemos usado tus datos.</li>
                <li>Revocar la autorización o pedir que borremos tus datos, cuando no haya un deber legal de conservarlos.</li>
                <li>Consultar tus datos gratis.</li>
                <li>Presentar quejas ante la Superintendencia de Industria y Comercio, después de haber hecho tu consulta o reclamo con nosotros.</li>
            </ul>

            <h2>5. Cómo ejercerlos</h2>
            <p>Escribe a {business.privacyEmail} o por WhatsApp con tu nombre, tu número de contacto y lo que necesitas.</p>
            <ul>
                <li><strong>Consultas:</strong> te respondemos en máximo 10 días hábiles. Si no es posible, te avisamos el motivo y respondemos en máximo 5 días hábiles más.</li>
                <li><strong>Reclamos</strong> (corrección, actualización, borrado o revocatoria): te respondemos en máximo 15 días hábiles, prorrogables por 8 días hábiles más con aviso. Si falta información, te la pedimos dentro de los 5 días siguientes; si no la recibimos en 2 meses, entendemos que desististe.</li>
            </ul>

            <h2>6. Con quién los compartimos</h2>
            <p>Con proveedores que nos ayudan a operar la tienda y que tratan los datos solo por encargo nuestro: alojamiento web y de datos, mensajería (WhatsApp), transportadoras y, si las aceptas, herramientas de medición. Algunos están fuera de Colombia; con ellos exigimos condiciones de seguridad y confidencialidad.</p>

            <h2>7. Seguridad y conservación</h2>
            <p>Protegemos tus datos con medidas técnicas y de acceso restringido. Los conservamos mientras sean necesarios para las finalidades descritas o mientras exista un deber legal de guardarlos.</p>

            <h2>8. Vigencia</h2>
            <p>Esta política rige desde el {LEGAL_UPDATED_AT}. Si la cambiamos, publicaremos la nueva versión en esta página con su fecha.</p>
        </ContentPage>
    );
}
