import Link from 'next/link';
import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {getStoreSettings} from '@/lib/store-settings';

const PATH = '/ayuda/garantias';

export const metadata = buildPageMetadata(
    'Cambios y garantías',
    'Garantía legal de calidad e idoneidad en todos los productos (Ley 1480 de 2011): cuánto dura, qué cubre y cómo solicitarla.',
    PATH,
);

export default async function WarrantyPage()
{
    const {business} = await getStoreSettings();

    return (
        <ContentPage path={PATH} title="Cambios y garantías" lead="Todos los productos tienen la garantía legal de calidad, idoneidad y seguridad del Estatuto del Consumidor (Ley 1480 de 2011).">
            <h2>Cuánto dura la garantía</h2>
            <p>El tiempo que indique el fabricante para cada producto. Si el fabricante no lo indica, la garantía es de un año para productos nuevos. Empieza a contar desde que recibes el producto.</p>

            <h2>Qué cubre</h2>
            <p>Fallas de fabricación o de calidad: que el producto no funcione como debe o no sirva para lo que se anunció. Primero lo revisamos; si la falla se confirma, lo reparamos, lo cambiamos por uno igual o, si no es posible, te devolvemos el dinero.</p>

            <h2>Qué no cubre</h2>
            <ul>
                <li>Desgaste normal por uso (por ejemplo, el labrado de una llanta o las pastillas de freno).</li>
                <li>Daños por instalación incorrecta, golpes, accidentes o uso distinto al indicado por el fabricante.</li>
                <li>Productos instalados en un vehículo que no aparece como compatible y que no confirmaste con un asesor.</li>
                <li>Fuerza mayor o caso fortuito, o el hecho de un tercero.</li>
            </ul>

            <h2>Cómo pedir la garantía</h2>
            <ol className="steps">
                <li><strong>Escríbenos</strong> por WhatsApp o a {business.email} con tu número de pedido o factura.</li>
                <li><strong>Cuéntanos qué pasa</strong> y envía fotos o un video corto de la falla.</li>
                <li><strong>Revisamos el caso</strong> y te respondemos en máximo 15 días hábiles con la solución.</li>
            </ol>

            <h2>Cambios por otro motivo</h2>
            <p>Si pediste una referencia equivocada o cambiaste de opinión, puedes usar el <Link href="/legal/retracto">derecho de retracto</Link> dentro de los 5 días hábiles siguientes a la entrega, con el producto sin usar y en su empaque original. Después de ese plazo, escríbenos y revisamos si es posible el cambio.</p>
        </ContentPage>
    );
}
