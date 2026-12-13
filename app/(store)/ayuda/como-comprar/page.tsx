import Link from 'next/link';
import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {buildPageMetadata} from '@/lib/seo/metadata';

const PATH = '/ayuda/como-comprar';

export const metadata = buildPageMetadata(
    '¿Cómo comprar?',
    'Compra en Surtiauto en 5 pasos: eliges productos, llevas más para bajar el precio por unidad y cierras el pedido por WhatsApp con un asesor.',
    PATH,
);

export default function HowToBuyPage()
{
    return (
        <ContentPage path={PATH} title="¿Cómo comprar?" lead="Armas el pedido en la tienda y lo cierras por WhatsApp con un asesor. Así confirmamos disponibilidad, envío y pago antes de que pagues.">
            <ol className="steps">
                <li><strong>Busca tu producto.</strong> Usa el buscador con el nombre, la referencia o la medida (por ejemplo, 205/55 R16), o entra por categoría.</li>
                <li><strong>Elige la cantidad.</strong> En la ficha ves la tabla de escalas: desde 4 unidades del mismo producto pagas precio mayorista, y entre más llevas, menos pagas por unidad.</li>
                <li><strong>Revisa tu carrito.</strong> Te mostramos el precio de cada escala, cuánto ahorras y cuántas unidades te faltan para la siguiente.</li>
                <li><strong>Toca &quot;Pedir por WhatsApp&quot;.</strong> Se abre el chat de ventas con tu pedido ya escrito y su número. Si quieres, agrega una nota (por ejemplo, si necesitas factura a nombre de tu empresa).</li>
                <li><strong>Confirma con el asesor.</strong> Te confirma disponibilidad, costo y tiempo de envío y la forma de pago. Cuando pagas, despachamos.</li>
            </ol>

            <p className="callout">
                <strong>¿No sabes qué referencia necesitas?</strong> Escríbenos con la placa del carro o una foto de la llanta o la batería que tienes y te decimos cuál es.
            </p>

            <h2>Antes de pedir</h2>
            <ul>
                <li>Los precios están en pesos colombianos. El total final, con el envío, te lo confirmamos antes de pagar.</li>
                <li>La escala se cuenta por producto: 4 llantas de la misma referencia, no 2 de una y 2 de otra.</li>
                <li>Revisa la compatibilidad en la ficha; si tienes dudas, pregúntanos antes de pedir.</li>
            </ul>

            <p>Más detalles en <Link href="/ayuda/envios">Envíos</Link>, <Link href="/ayuda/garantias">Cambios y garantías</Link> y <Link href="/ayuda/preguntas-frecuentes">Preguntas frecuentes</Link>.</p>
        </ContentPage>
    );
}
