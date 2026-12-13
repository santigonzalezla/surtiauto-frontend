import Link from 'next/link';
import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {buildPageMetadata} from '@/lib/seo/metadata';

const PATH = '/quienes-somos';

export const metadata = buildPageMetadata(
    'Quiénes somos',
    'Surtiauto by Palermo: repuestos, llantas y aseo automotriz con precio por volumen para talleres, negocios y conductores en toda Colombia.',
    PATH,
);

// Texto base: la historia y los datos propios de Palermo los entrega el cliente
export default function AboutPage()
{
    return (
        <ContentPage path={PATH} title="Quiénes somos" lead="Surtiauto es la tienda en línea de Palermo para surtir tu negocio o tu carro con repuestos, llantas y productos de aseo automotriz.">
            <h2>Lo que hacemos</h2>
            <p>Vendemos al detal y al por mayor con una regla simple: <strong>entre más llevas, menos pagas por unidad</strong>. Cada producto tiene su tabla de escalas, visible antes de comprar, para que sepas exactamente cuánto ahorras.</p>

            <h2>Para quién</h2>
            <ul>
                <li><strong>Talleres, lavaderos y tiendas</strong> que se surten cada semana y necesitan buen precio por volumen.</li>
                <li><strong>Flotas y empresas</strong> que compran varias unidades de la misma referencia.</li>
                <li><strong>Conductores</strong> que quieren cambiar las llantas, la batería o hacer el mantenimiento de su carro.</li>
            </ul>

            <h2>Cómo trabajamos</h2>
            <p>Armas el pedido en la tienda y lo cierras por WhatsApp con un asesor de verdad, que confirma disponibilidad, envío y pago, y te ayuda a encontrar la referencia correcta. Despachamos a toda Colombia.</p>

            <p>Si tienes un negocio, mira lo que tenemos <Link href="/para-negocios">para negocios</Link>.</p>
        </ContentPage>
    );
}
