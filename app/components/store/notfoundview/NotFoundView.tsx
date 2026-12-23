import Link from 'next/link';
import {SearchX} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import {WhatsApp} from '@/app/components/svg';
import type {Category} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';
import styles from './notfoundview.module.css';

// 404 útil (skill frontend-seo): nunca un callejón sin salida. El buscador ya está en el encabezado;
// aquí van las categorías y el WhatsApp, que es por donde compra la mayoría.
const NotFoundView = async () =>
{
    const {whatsapp} = await getStoreSettings();
    const categories = await apiGet<Category[]>('category', {tags: ['categories']});

    return (
        <section className={styles.notFound} aria-labelledby="not-found-title">
            <span className={styles.icon} aria-hidden="true"><SearchX/></span>
            <p className={styles.code}>Error 404</p>
            <h1 id="not-found-title" className={styles.title}>No encontramos esta página</h1>
            <p className={styles.text}>
                Puede que el producto ya no esté publicado o que el enlace tenga un error. Busca arriba, entra a una categoría o escríbenos y te lo conseguimos.
            </p>

            <div className={styles.actions}>
                <Button href="/catalogo" size="large">Ver el catálogo</Button>
                <Button variant="whatsapp" size="large" href={buildWhatsAppLink(whatsapp.number, 'Hola, estoy buscando un producto y no lo encontré en la tienda.')} isExternal icon={<WhatsApp/>}>
                    Escríbenos por WhatsApp
                </Button>
            </div>

            {categories && categories.length > 0 && (
                <nav aria-label="Categorías" className={styles.categories}>
                    <h2 className={styles.categoriesTitle}>Categorías</h2>
                    <ul className={styles.categoryList}>
                        {categories.map(category => (
                            <li key={category.id}><Link href={`/categoria/${category.slug}`} className={styles.categoryLink}>{category.name}</Link></li>
                        ))}
                    </ul>
                </nav>
            )}
        </section>
    );
};

export default NotFoundView;
