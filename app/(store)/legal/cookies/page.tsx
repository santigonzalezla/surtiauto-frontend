import ContentPage from '@/app/components/content/contentpage/ContentPage';
import CookiePreferencesButton from '@/app/components/consent/cookiepreferencesbutton/CookiePreferencesButton';
import {LEGAL_UPDATED_AT} from '@/lib/business-info';
import {COOKIE_POLICY_PATH, DATA_POLICY_PATH} from '@/lib/analytics/consent-config';
import {buildPageMetadata} from '@/lib/seo/metadata';
import {getStoreSettings} from '@/lib/store-settings';

export const metadata = buildPageMetadata(
    'Política de cookies',
    'Qué cookies usa la tienda de Surtiauto, para qué sirven y cómo aceptarlas, rechazarlas o cambiar tu decisión.',
    COOKIE_POLICY_PATH,
);

interface CookieRow
{
    name:     string;
    provider: string;
    purpose:  string;
    duration: string;
}

const NECESSARY_COOKIES: CookieRow[] = [
    {name: 'cc_cookie',             provider: 'Surtiauto', purpose: 'Guarda tu elección en este banner y la versión de la política que viste.', duration: '6 meses'},
    {name: 'sa_cart (localStorage)', provider: 'Surtiauto', purpose: 'Guarda los productos de tu carrito en este navegador.', duration: 'Hasta que vacíes el carrito'},
    {name: 'sa_rt',                 provider: 'Surtiauto', purpose: 'Mantiene la sesión del panel de administración (solo para el equipo de la tienda).', duration: '7 días'},
];

const ANALYTICS_COOKIES: CookieRow[] = [
    {name: '_ga, _ga_*',  provider: 'Google Analytics', purpose: 'Distingue visitas para contar cuántas personas usan la tienda y qué páginas ven.', duration: '2 años'},
    {name: '_clck, _clsk', provider: 'Microsoft Clarity', purpose: 'Mapas de calor y grabaciones de la sesión, con los campos de texto ocultos, para ver dónde se traba la compra.', duration: '1 año y 1 día'},
];

const CookieTable = ({rows}: {rows: CookieRow[]}) =>
(
    <div className="table-scroll">
        <table>
            <thead>
                <tr><th scope="col">Cookie</th><th scope="col">De quién</th><th scope="col">Para qué</th><th scope="col">Duración</th></tr>
            </thead>
            <tbody>
                {rows.map(cookieRow => (
                    <tr key={cookieRow.name}><td><code>{cookieRow.name}</code></td><td>{cookieRow.provider}</td><td>{cookieRow.purpose}</td><td>{cookieRow.duration}</td></tr>
                ))}
            </tbody>
        </table>
    </div>
);

// Borrador para el abogado del cliente: debe coincidir con las categorías del banner (lib/analytics/consent-config.ts)
export default async function CookiePolicyPage()
{
    const {business} = await getStoreSettings();

    return (
        <ContentPage path={COOKIE_POLICY_PATH} title="Política de cookies" lead="Las cookies son archivos pequeños que la tienda guarda en tu navegador. Aquí te contamos cuáles usamos y cómo decidir sobre ellas." updatedAt={LEGAL_UPDATED_AT}>
            <h2>1. Tu decisión manda</h2>
            <p>Al entrar por primera vez te preguntamos. Solo usamos cookies de medición o publicidad si las aceptas; las necesarias siempre están activas porque sin ellas la tienda no funciona. Rechazar no te impide comprar.</p>
            <p>Puedes cambiar tu decisión cuando quieras en <CookiePreferencesButton/>, que también está en el pie de página.</p>

            <h2>2. Necesarias</h2>
            <CookieTable rows={NECESSARY_COOKIES}/>

            <h2>3. Medición (solo si las aceptas)</h2>
            <p>Usamos Google Tag Manager para cargar estas herramientas solo después de que aceptas. Hasta entonces Google recibe, como máximo, señales sin cookies y sin identificadores (modo de consentimiento).</p>
            <CookieTable rows={ANALYTICS_COOKIES}/>
            <p>Aparte, nuestro proveedor de alojamiento (Vercel) mide visitas por página y la velocidad de carga sin cookies y sin guardar datos que te identifiquen. Esa medición no deja nada en tu navegador.</p>

            <h2>4. Publicidad</h2>
            <p>Hoy no hacemos campañas ni usamos cookies de publicidad. Si en el futuro las usamos, actualizaremos esta política y te volveremos a preguntar.</p>

            <h2>5. Cómo borrarlas</h2>
            <p>Si retiras la medición, borramos las cookies de Google Analytics y Clarity de este sitio. También puedes borrar todas las cookies desde la configuración de tu navegador.</p>

            <h2>6. Prueba de tu autorización</h2>
            <p>Guardamos qué elegiste, cuándo y con qué versión de esta política, junto con un identificador anónimo, parte de tu dirección IP y el tipo de navegador. Lo conservamos como prueba de tu autorización, como exige la Ley 1581 de 2012. Más detalles en la <a href={DATA_POLICY_PATH}>política de tratamiento de datos</a> o escribiendo a {business.privacyEmail}.</p>
        </ContentPage>
    );
}
