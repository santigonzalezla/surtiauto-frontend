import type {ReactNode} from 'react';
import {GoogleTagManager} from '@next/third-parties/google';
import {Analytics} from '@vercel/analytics/next';
import {SpeedInsights} from '@vercel/speed-insights/next';
import ConsentManager from '@/app/components/consent/consentmanager/ConsentManager';
import WebVitalsReporter from '@/app/components/consent/webvitalsreporter/WebVitalsReporter';
import CartDrawer from '@/app/components/cart/cartdrawer/CartDrawer';
import JsonLd from '@/app/components/seo/jsonld/JsonLd';
import Footer from '@/app/components/store/footer/Footer';
import Header from '@/app/components/store/header/Header';
import TopBar from '@/app/components/store/topbar/TopBar';
import WhatsAppFab from '@/app/components/store/whatsappfab/WhatsAppFab';
import {StoreSettingsProvider} from '@/context/StoreSettingsContext';
import type {Category} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {GTM_ID} from '@/lib/constants';
import {buildOrganizationJsonLd, buildWebSiteJsonLd} from '@/lib/seo/jsonld';
import {getStoreSettings} from '@/lib/store-settings';

// Marco de la tienda pública: lo usan el layout de (store) y la página 404 global.
// Next deduplica los fetch iguales, así que las páginas pueden volver a pedir las categorías sin costo extra.
// La configuración (WhatsApp, datos del comercio) baja al marco por props y a los componentes cliente por contexto.
// La medición (GTM con GA4 y Clarity) y el banner de cookies van aquí y no en el layout raíz: el panel no se mide.
// Vercel Analytics y Speed Insights no usan cookies ni guardan identificadores: no dependen del consentimiento.
const StoreShell = async ({children}: {children: ReactNode}) =>
{
    const [categories, storeSettings] = await Promise.all([
        apiGet<Category[]>('category', {tags: ['categories']}),
        getStoreSettings(),
    ]);

    return (
        <StoreSettingsProvider whatsapp={storeSettings.whatsapp}>
            <JsonLd data={[buildOrganizationJsonLd(storeSettings), buildWebSiteJsonLd()]}/>
            <a href="#contenido" className="skip-link">Saltar al contenido</a>
            <TopBar announcement={storeSettings.announcement} whatsappNumber={storeSettings.whatsapp.number}/>
            <Header categories={categories ?? []}/>
            <main id="contenido">{children}</main>
            <Footer business={storeSettings.business}/>
            <WhatsAppFab whatsappNumber={storeSettings.whatsapp.number}/>
            <CartDrawer/>
            {GTM_ID && <GoogleTagManager gtmId={GTM_ID}/>}
            <ConsentManager/>
            <WebVitalsReporter/>
            <Analytics/>
            <SpeedInsights/>
        </StoreSettingsProvider>
    );
};

export default StoreShell;
