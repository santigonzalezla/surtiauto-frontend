import type {FaqItem} from '@/lib/seo/jsonld';

// Preguntas generales de la tienda (página de ayuda + JSON-LD FAQPage). Respuestas en texto plano.
export const STORE_FAQS: FaqItem[] = [
    {
        question: '¿Cómo funciona el precio por volumen?',
        answer:   'Cada producto tiene escalas de precio: entre más unidades llevas del mismo producto, menos pagas por unidad. En la ficha ves la tabla de escalas y en el carrito te mostramos cuántas unidades te faltan para la siguiente.',
    },
    {
        question: '¿Puedo combinar productos distintos para llegar a una escala?',
        answer:   'No. La escala se cuenta por producto: por ejemplo, 4 llantas de la misma referencia. Si tienes un pedido grande con varias referencias, escríbenos y te cotizamos.',
    },
    {
        question: '¿Venden al detal o solo al por mayor?',
        answer:   'Las dos cosas. Puedes comprar desde una unidad; el precio mayorista aplica desde 4 unidades del mismo producto.',
    },
    {
        question: '¿Cómo hago un pedido?',
        answer:   'Agrega los productos al carrito y toca "Pedir por WhatsApp". Te llega el pedido armado al chat de ventas, un asesor confirma disponibilidad, costo de envío y forma de pago, y luego despachamos.',
    },
    {
        question: '¿Cómo pago?',
        answer:   'Por ahora el pago se acuerda por WhatsApp con el asesor, después de confirmar tu pedido. Muy pronto vas a poder pagar en línea.',
    },
    {
        question: '¿Hacen envíos a toda Colombia?',
        answer:   'Sí. El costo y el tiempo de entrega dependen de la ciudad y del tamaño del pedido, y te los confirmamos antes de que pagues.',
    },
    {
        question: '¿Cómo sé qué referencia le sirve a mi carro?',
        answer:   'En cada ficha ves los vehículos compatibles. Si tienes dudas, escríbenos por WhatsApp con la placa, la foto de la llanta o la referencia que tienes y te decimos cuál es.',
    },
    {
        question: '¿Puedo devolver un producto?',
        answer:   'Sí. Tienes 5 días hábiles desde que lo recibes para retractarte de la compra, siempre que el producto esté sin usar y en su empaque original.',
    },
    {
        question: '¿Los productos tienen garantía?',
        answer:   'Sí. Todos tienen la garantía legal por calidad e idoneidad, por el tiempo que indique el fabricante. Si un producto falla, escríbenos con la factura y fotos del problema.',
    },
];
