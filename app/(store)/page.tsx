import Button from '@/app/components/ui/button/Button';
import Chip from '@/app/components/ui/chip/Chip';
import ProductCard from '@/app/components/product/productcard/ProductCard';
import CategoryCard from '@/app/components/store/categorycard/CategoryCard';
import HelpBand from '@/app/components/store/helpband/HelpBand';
import HomeBento from '@/app/components/store/homebento/HomeBento';
import ProductRail from '@/app/components/store/productrail/ProductRail';
import SectionHeading from '@/app/components/store/sectionheading/SectionHeading';
import {SectionType} from '@/app/interfaces/enums';
import type {Category, Paginated, ProductCard as ProductCardData, Section} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import styles from './page.module.css';

// Bloques del admin que se pintan como riel de productos (los demás tipos llegan con sus diseños propios)
const RAIL_SECTION_TYPES = new Set<SectionType>([SectionType.PRODUCT_RAIL, SectionType.VOLUME_DEAL, SectionType.KIT, SectionType.LAST_UNITS]);

const CATALOG_PREVIEW_SIZE = 8;   // dos filas completas de 4

export default async function HomePage()
{
    const [categories, sections, featuredProducts, catalogPage] = await Promise.all([
        apiGet<Category[]>('category', {tags: ['categories']}),
        apiGet<Section[]>('section', {tags: ['sections', 'products']}),
        apiGet<ProductCardData[]>('product/featured', {tags: ['products']}),
        apiGet<Paginated<ProductCardData>>(`product?limit=${CATALOG_PREVIEW_SIZE}&sort=recommended`, {tags: ['products']}),
    ]);

    const railSections = (sections ?? []).filter(section => RAIL_SECTION_TYPES.has(section.type) && section.products.length > 0);

    return (
        <div className={styles.page}>
            <div className={styles.hero}>
                <nav aria-label="Categorías" className={styles.chips}>
                    <Chip label="Todo" href="/catalogo" isSelected/>
                    {(categories ?? []).map(category => <Chip key={category.id} label={category.name} href={`/categoria/${category.slug}`}/>)}
                </nav>

                <HomeBento/>

                {railSections.length > 0
                    ? railSections.map(section => (
                        <ProductRail key={section.id} id={`section-${section.id}`} title={section.title} badge={section.subtitle ?? undefined} products={section.products}/>
                    ))
                    : (
                        <ProductRail
                            id="volume-offers"
                            title="Ofertas por volumen"
                            badge="Precio baja con la cantidad"
                            products={featuredProducts ?? []}
                            link={{label: 'Ver todo', href: '/catalogo'}}
                        />
                    )}
            </div>

            <section className={styles.catalog} aria-labelledby="catalog-title">
                <div className={styles.container}>
                    <SectionHeading
                        id="catalog-title"
                        title="Catálogo"
                        subtitle={catalogPage ? `${catalogPage.total} productos · precios con IVA incluido` : undefined}
                    />
                    {!catalogPage?.data.length
                        ? <p className={styles.empty}>Estamos actualizando el catálogo. Vuelve en unos minutos o escríbenos por WhatsApp.</p>
                        : (
                            <ul className={styles.grid}>
                                {catalogPage.data.map(product => <li key={product.id}><ProductCard product={product}/></li>)}
                            </ul>
                        )}
                    <div className={styles.more}>
                        <Button href="/catalogo" variant="secondary" size="large">Ver todo el catálogo</Button>
                    </div>
                </div>
            </section>

            {!!categories?.length && (
                <section id="categorias" className={styles.container} aria-labelledby="categories-title">
                    <SectionHeading id="categories-title" title="Compra por categoría" link={{label: 'Ver todas', href: '/catalogo'}}/>
                    <ul className={styles.categoryGrid}>
                        {categories.map(category => <li key={category.id}><CategoryCard category={category}/></li>)}
                    </ul>
                </section>
            )}

            <div className={styles.container}>
                <HelpBand/>
            </div>
        </div>
    );
}
