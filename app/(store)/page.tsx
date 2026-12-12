import Link from 'next/link';
import {apiGet} from '@/lib/api';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './page.module.css';

// Inicio provisional: confirma que la tienda lee la API. Se reemplaza por el home del Figma.
export default async function HomePage()
{
    const categories = await apiGet<Category[]>('category', {tags: ['categories']});

    return (
        <main className={styles.page}>
            <h1 className={styles.title}>Surtiauto by Palermo</h1>
            <p className={styles.subtitle}>Entre más llevas, menos pagas.</p>
            {!categories?.length
                ? <p className={styles.empty}>No pudimos cargar las categorías. Revisa que la API esté corriendo.</p>
                : (
                    <ul className={styles.categories}>
                        {categories.map(category => (
                            <li key={category.id}>
                                <Link href={`/categoria/${category.slug}`} className={styles.category}>
                                    {category.name} <span>{category.productCount}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
        </main>
    );
}
