import ContentPage from '@/app/components/content/contentpage/ContentPage';
import {WhatsApp} from '@/app/components/svg';
import Button from '@/app/components/ui/button/Button';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';

const PATH = '/para-negocios';

export const metadata = buildPageMetadata(
    'Para negocios',
    'Precio mayorista desde 4 unidades para talleres, lavaderos, tiendas y flotas. Cotiza pedidos grandes de repuestos, llantas y aseo automotriz por WhatsApp.',
    PATH,
);

// Ejemplo ilustrativo de escalas (el mismo de la imagen de marca)
const EXAMPLE_TIERS = [
    {range: '1 a 3 unidades',   unitPrice: '$ 320.000', saving: '—'},
    {range: '4 a 7 unidades',   unitPrice: '$ 299.000', saving: '7 %'},
    {range: '12 o más unidades', unitPrice: '$ 269.000', saving: '16 %'},
];

export default async function BusinessPage()
{
    const {whatsapp} = await getStoreSettings();

    return (
        <ContentPage path={PATH} title="Para negocios" lead="Si tienes un taller, un lavadero, una tienda o una flota, compras a precio mayorista desde 4 unidades del mismo producto, sin trámites ni mínimos de compra.">
            <h2>Así funcionan las escalas</h2>
            <p>Cada producto tiene su propia tabla. Este es un ejemplo con una llanta:</p>
            <table>
                <thead>
                    <tr><th scope="col">Cantidad</th><th scope="col">Precio por unidad</th><th scope="col">Ahorro</th></tr>
                </thead>
                <tbody>
                    {EXAMPLE_TIERS.map(exampleTier => (
                        <tr key={exampleTier.range}><td>{exampleTier.range}</td><td>{exampleTier.unitPrice}</td><td>{exampleTier.saving}</td></tr>
                    ))}
                </tbody>
            </table>

            <h2>Lo que te ofrecemos</h2>
            <ul>
                <li><strong>Precio por volumen visible</strong> en cada producto, sin tener que pedir cotización.</li>
                <li><strong>Pedidos grandes y recurrentes:</strong> si necesitas muchas referencias o cantidades mayores a la última escala, te cotizamos aparte.</li>
                <li><strong>Factura a nombre de tu empresa:</strong> indícalo en la nota del pedido.</li>
                <li><strong>Asesoría con referencias:</strong> te ayudamos a encontrar la referencia exacta para cada vehículo.</li>
                <li><strong>Envíos a toda Colombia</strong>, con costo confirmado antes de pagar.</li>
            </ul>

            <h2>Cotiza tu pedido</h2>
            <p>Envíanos la lista de productos y cantidades, o una foto de tu pedido habitual, y te respondemos con precios y tiempos de entrega.</p>
            <div>
                <Button
                    href={buildWhatsAppLink(whatsapp.number, 'Hola, tengo un negocio y quiero cotizar un pedido al por mayor.')}
                    isExternal
                    size="large"
                    icon={<WhatsApp/>}
                >
                    Cotizar por WhatsApp
                </Button>
            </div>
        </ContentPage>
    );
}
