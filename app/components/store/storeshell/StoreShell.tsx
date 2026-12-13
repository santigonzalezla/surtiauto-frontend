import type {ReactNode} from 'react';
import CartDrawer from '@/app/components/cart/cartdrawer/CartDrawer';
import JsonLd from '@/app/components/seo/jsonld/JsonLd';
import Footer from '@/app/components/store/footer/Footer';
import Header from '@/app/components/store/header/Header';
import TopBar from '@/app/components/store/topbar/TopBar';
import WhatsAppFab from '@/app/components/store/whatsappfab/WhatsAppFab';
import type {Category, PublicSettings} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildOrganizationJsonLd, buildWebSiteJsonLd} from '@/lib/seo/jsonld';

// Marco de la tienda pública: lo usan el layout de (store) y la página 404 global.
// Next deduplica los fetch iguales, así que las páginas pueden volver a pedir las categorías sin costo extra.
const StoreShell = async ({children}: {children: ReactNode}) =>
{
    const [categories, settings] = await Promise.all([
        apiGet<Category[]>('category', {tags: ['categories']}),
        apiGet<PublicSettings>('setting', {tags: ['settings']}),
    ]);

    const announcement = settings?.announcementBar?.isActive ? settings.announcementBar.text : undefined;

    return (
        <>
            <JsonLd data={[buildOrganizationJsonLd(settings), buildWebSiteJsonLd()]}/>
            <a href="#contenido" className="skip-link">Saltar al contenido</a>
            <TopBar announcement={announcement}/>
            <Header categories={categories ?? []}/>
            <main id="contenido">{children}</main>
            <Footer/>
            <WhatsAppFab/>
            <CartDrawer/>
        </>
    );
};

export default StoreShell;
