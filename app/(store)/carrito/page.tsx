import type {Metadata} from 'next';
import CartPageView from '@/app/components/cart/cartpageview/CartPageView';
import ProductRail from '@/app/components/store/productrail/ProductRail';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import styles from './page.module.css';

// El carrito es de cada persona: no se indexa (skill frontend-seo)
export const metadata: Metadata = {
    title:  'Tu carrito',
    robots: {index: false, follow: true},
};

// El contenido del carrito vive en el navegador (CartPageView); el riel de sugeridos sale del servidor
export default async function CartPage()
{
    const featuredProducts = await apiGet<ProductCard[]>('product/featured', {tags: ['products']});

    return (
        <div className={styles.page}>
            <div className={styles.container}><CartPageView/></div>

            {featuredProducts && featuredProducts.length > 0 && (
                <section className={styles.suggestions}>
                    <div className={styles.container}>
                        <ProductRail id="cart-suggestions" title="Completa y sube de escala" badge="Mismo envío" products={featuredProducts}/>
                    </div>
                </section>
            )}
        </div>
    );
}
