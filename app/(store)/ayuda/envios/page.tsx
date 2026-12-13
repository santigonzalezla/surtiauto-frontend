import Link from 'next/link';
import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {buildPageMetadata} from '@/lib/seo/metadata';

const PATH = '/ayuda/envios';

export const metadata = buildPageMetadata(
    'Envíos',
    'Envíos de repuestos, llantas y productos de aseo automotriz a toda Colombia. El costo y el tiempo se confirman por WhatsApp antes de pagar.',
    PATH,
);

export default function ShippingPage()
{
    return (
        <ContentPage path={PATH} title="Envíos" lead="Despachamos a toda Colombia. El costo y el tiempo de entrega dependen de tu ciudad y del tamaño del pedido, y siempre te los confirmamos antes de que pagues.">
            <h2>Cómo calculamos el envío</h2>
            <ul>
                <li><strong>Ciudad de destino.</strong> Las ciudades principales suelen tener tarifas y tiempos menores que los municipios alejados.</li>
                <li><strong>Peso y volumen.</strong> Llantas, rines y baterías ocupan más espacio que un filtro o un shampoo, y eso cambia la tarifa.</li>
                <li><strong>Cantidad.</strong> En pedidos grandes revisamos la mejor forma de despachar para que el envío pese menos en el total.</li>
            </ul>

            <h2>Tiempos de entrega</h2>
            <p>Despachamos después de confirmar el pago. El tiempo en tránsito depende de la transportadora y de tu ciudad; el asesor te lo indica al confirmar el pedido y te comparte el número de guía para que hagas el seguimiento.</p>

            <h2>Cuando recibas tu pedido</h2>
            <ul>
                <li>Revisa que el empaque llegue en buen estado antes de firmar la guía.</li>
                <li>Si ves golpes, humedad o el empaque abierto, déjalo anotado en la guía y escríbenos ese mismo día con fotos.</li>
                <li>Verifica que las referencias y cantidades coincidan con tu pedido.</li>
            </ul>

            <p className="callout">
                Si cambias de opinión, tienes 5 días hábiles desde la entrega para retractarte. Mira las condiciones en <Link href="/legal/retracto">Derecho de retracto</Link>.
            </p>
        </ContentPage>
    );
}
