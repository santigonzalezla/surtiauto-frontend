import type {ReactNode} from 'react';
import CartDrawer from '@/app/components/cart/cartdrawer/CartDrawer';
import JsonLd from '@/app/components/seo/jsonld/JsonLd';
import Footer from '@/app/components/store/footer/Footer';
import Header from '@/app/components/store/header/Header';
import TopBar from '@/app/components/store/topbar/TopBar';
import WhatsAppFab from '@/app/components/store/whatsappfab/WhatsAppFab';
import {StoreSettingsProvider} from '@/context/StoreSettingsContext';
import type {Category} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildOrganizationJsonLd, buildWebSiteJsonLd} from '@/lib/seo/jsonld';
import {getStoreSettings} from '@/lib/store-settings';

// Marco de la tienda pública: lo usan el layout de (store) y la página 404 global.
// Next deduplica los fetch iguales, así que las páginas pueden volver a pedir las categorías sin costo extra.
// La configuración (WhatsApp, datos del comercio) baja al marco por props y a los componentes cliente por contexto.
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
        </StoreSettingsProvider>
    );
};

export default StoreShell;
