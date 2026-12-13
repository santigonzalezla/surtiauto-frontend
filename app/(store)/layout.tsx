import CartDrawer from '@/app/components/cart/cartdrawer/CartDrawer';
import Footer from '@/app/components/store/footer/Footer';
import Header from '@/app/components/store/header/Header';
import TopBar from '@/app/components/store/topbar/TopBar';
import WhatsAppFab from '@/app/components/store/whatsappfab/WhatsAppFab';
import type {Category, PublicSettings} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';

// Marco de la tienda pública. Next deduplica los fetch iguales, así que las páginas
// pueden volver a pedir las categorías sin costo extra.
export default async function StoreLayout({children}: Readonly<{children: React.ReactNode}>)
{
    const [categories, settings] = await Promise.all([
        apiGet<Category[]>('category', {tags: ['categories']}),
        apiGet<PublicSettings>('setting', {tags: ['settings']}),
    ]);

    const announcement = settings?.announcementBar?.isActive ? settings.announcementBar.text : undefined;

    return (
        <>
            <a href="#contenido" className="skip-link">Saltar al contenido</a>
            <TopBar announcement={announcement}/>
            <Header categories={categories ?? []}/>
            <main id="contenido">{children}</main>
            <Footer/>
            <WhatsAppFab/>
            <CartDrawer/>
        </>
    );
}
