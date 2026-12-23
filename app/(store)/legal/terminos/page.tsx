import Link from 'next/link';
import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {LEGAL_UPDATED_AT} from '@/lib/business-info';
import {SITE_URL} from '@/lib/constants';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {getStoreSettings} from '@/lib/store-settings';

const PATH = '/legal/terminos';

export const metadata = buildPageMetadata(
    'Términos y condiciones',
    'Términos y condiciones de compra en Surtiauto: precios por volumen, pedidos por WhatsApp, pagos, envíos, garantías y retracto.',
    PATH,
);

// Borrador: lo valida el abogado del cliente antes de publicar
export default async function TermsPage()
{
    const {business} = await getStoreSettings();

    return (
        <ContentPage path={PATH} title="Términos y condiciones" lead="Estas condiciones aplican a las compras que haces en esta tienda. Al enviar un pedido, aceptas lo que se describe aquí." updatedAt={LEGAL_UPDATED_AT}>
            <h2>1. Quién vende</h2>
            <p>La tienda {SITE_URL.replace(/^https?:\/\//, '')} es operada por <strong>{business.legalName}</strong>, NIT {business.taxId}, con domicilio en {business.address}, {business.city}. Correo de atención: {business.email}.</p>

            <h2>2. Productos y precios</h2>
            <ul>
                <li>Los precios están en pesos colombianos e incluyen los impuestos que apliquen. El costo de envío no está incluido y se informa antes del pago.</li>
                <li>Cada producto tiene escalas de precio por cantidad. La escala se calcula <strong>por producto</strong>, según las unidades de esa misma referencia en el pedido.</li>
                <li>El precio que aplica es el vigente cuando envías el pedido, calculado por nuestro sistema. Si hay un error evidente de precio, te avisamos antes de confirmar y puedes cancelar sin costo.</li>
                <li>Las fotos son de referencia. La compatibilidad con vehículos se informa de buena fe; si tienes dudas, confírmala con un asesor antes de comprar.</li>
            </ul>

            <h2>3. Cómo se hace un pedido</h2>
            <ol>
                <li>Al tocar &quot;Pedir por WhatsApp&quot; registramos tu solicitud con un número de pedido y se abre el chat de ventas.</li>
                <li>Ese mensaje es una <strong>solicitud de compra</strong>: un asesor confirma disponibilidad, precio total, envío y forma de pago.</li>
                <li>La compra queda en firme cuando aceptas esas condiciones y pagas. Hasta entonces, la disponibilidad no está reservada.</li>
            </ol>

            <h2>4. Pagos</h2>
            <p>Por ahora, los medios de pago se acuerdan con el asesor por WhatsApp. Nunca te pediremos claves ni códigos de tus cuentas.</p>

            <h2>5. Envíos</h2>
            <p>Despachamos a toda Colombia después de confirmar el pago. Costos, tiempos y recomendaciones en <Link href="/ayuda/envios">Envíos</Link>.</p>

            <h2>6. Garantía y retracto</h2>
            <p>Todos los productos tienen la garantía legal de la Ley 1480 de 2011 (<Link href="/ayuda/garantias">Cambios y garantías</Link>) y puedes retractarte dentro de los 5 días hábiles siguientes a la entrega (<Link href="/legal/retracto">Derecho de retracto</Link>).</p>

            <h2>7. Datos personales</h2>
            <p>Tratamos tus datos según nuestra <Link href="/legal/tratamiento-de-datos">Política de tratamiento de datos</Link>.</p>

            <h2>8. Propiedad intelectual</h2>
            <p>Los textos, fotos, logos y diseño de la tienda son de {business.legalName} o de sus proveedores y no se pueden usar sin autorización.</p>

            <h2>9. Peticiones, quejas y reclamos</h2>
            <p>Escríbenos por WhatsApp o a {business.email}. Si no quedas conforme con la respuesta, puedes acudir a la Superintendencia de Industria y Comercio.</p>

            <h2>10. Ley aplicable</h2>
            <p>Estas condiciones se rigen por las leyes de Colombia, en especial la Ley 1480 de 2011 (Estatuto del Consumidor) y la Ley 527 de 1999 (comercio electrónico).</p>
        </ContentPage>
    );
}
