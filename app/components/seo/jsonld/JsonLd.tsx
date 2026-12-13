// Datos estructurados para buscadores y motores de IA. Se escapa "<" para que un texto
// del producto nunca pueda cerrar el <script> (recomendación de Next).
const JsonLd = ({data}: {data: object | object[]}) =>
(
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}/>
);

export default JsonLd;
