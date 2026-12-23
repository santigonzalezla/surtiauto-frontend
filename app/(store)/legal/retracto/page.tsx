import Link from 'next/link';
import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {LEGAL_UPDATED_AT} from '@/lib/business-info';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {getStoreSettings} from '@/lib/store-settings';

const PATH = '/legal/retracto';

export const metadata = buildPageMetadata(
    'Derecho de retracto',
    'Tienes 5 días hábiles desde la entrega para retractarte de tu compra en Surtiauto (artículo 47 de la Ley 1480 de 2011). Condiciones y cómo hacerlo.',
    PATH,
);

// Borrador según el artículo 47 de la Ley 1480 de 2011: lo valida el abogado del cliente
export default async function WithdrawalPage()
{
    const {business} = await getStoreSettings();

    return (
        <ContentPage path={PATH} title="Derecho de retracto" lead="Como compras a distancia, puedes arrepentirte de tu compra dentro de los 5 días hábiles siguientes a la entrega, sin tener que explicar el motivo." updatedAt={LEGAL_UPDATED_AT}>
            <h2>Plazo</h2>
            <p>Tienes <strong>5 días hábiles contados desde el día en que recibes el producto</strong> (artículo 47 de la Ley 1480 de 2011, Estatuto del Consumidor).</p>

            <h2>Condiciones</h2>
            <ul>
                <li>El producto debe estar <strong>sin usar ni instalar</strong>, en su empaque original y con todos sus accesorios, manuales y etiquetas.</li>
                <li>Lo devuelves por los mismos medios y en las mismas condiciones en que lo recibiste.</li>
                <li>Los costos de transporte de la devolución corren por tu cuenta.</li>
            </ul>

            <h2>Cuándo no aplica</h2>
            <ul>
                <li>Productos que ya se instalaron o se usaron (por ejemplo, llantas montadas o baterías conectadas).</li>
                <li>Productos hechos o adaptados a tu pedido, según tus especificaciones.</li>
                <li>Productos que por su naturaleza no se pueden devolver o se deterioran rápido, como líquidos o productos de aseo con el sello abierto.</li>
            </ul>

            <h2>Cómo hacerlo</h2>
            <ol className="steps">
                <li><strong>Avísanos dentro del plazo</strong> por WhatsApp o a {business.email}, con tu número de pedido.</li>
                <li><strong>Te indicamos cómo enviar el producto</strong> y lo revisamos cuando llegue.</li>
                <li><strong>Te devolvemos el dinero</strong> completo, sin descuentos ni retenciones, en un plazo máximo de 30 días calendario desde que ejerciste el derecho.</li>
            </ol>

            <p className="callout">Si el producto llegó con una falla, no es retracto sino garantía: mira <Link href="/ayuda/garantias">Cambios y garantías</Link>.</p>
        </ContentPage>
    );
}
