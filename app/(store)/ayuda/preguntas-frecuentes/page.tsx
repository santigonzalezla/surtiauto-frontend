import ContentPage from '@/app/components/content/contentpage/ContentPage';
import FaqList from '@/app/components/content/faqlist/FaqList';
import JsonLd from '@/app/components/seo/jsonld/JsonLd';
import {STORE_FAQS} from '@/lib/faq-content';
import {buildFaqPageJsonLd} from '@/lib/seo/jsonld';
import {buildPageMetadata} from '@/lib/seo/metadata';

const PATH = '/ayuda/preguntas-frecuentes';

export const metadata = buildPageMetadata(
    'Preguntas frecuentes',
    'Respuestas sobre precios por volumen, pedidos por WhatsApp, pagos, envíos a toda Colombia, devoluciones y garantías en Surtiauto.',
    PATH,
);

export default function FaqPage()
{
    return (
        <ContentPage path={PATH} title="Preguntas frecuentes" lead="Lo que más nos preguntan sobre precios, pedidos, envíos y garantías.">
            <JsonLd data={buildFaqPageJsonLd(STORE_FAQS)}/>
            <FaqList faqItems={STORE_FAQS}/>
        </ContentPage>
    );
}
