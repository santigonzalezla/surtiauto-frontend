import Button from '@/app/components/ui/button/Button';
import Chip from '@/app/components/ui/chip/Chip';
import ProductCard from '@/app/components/product/productcard/ProductCard';
import CategoryCard from '@/app/components/store/categorycard/CategoryCard';
import HelpBand from '@/app/components/store/helpband/HelpBand';
import BulkShowcase from '@/app/components/store/bulkshowcase/BulkShowcase';
import FlashSale from '@/app/components/store/flashsale/FlashSale';
import HomeBento from '@/app/components/store/homebento/HomeBento';
import KitBento from '@/app/components/store/kitbento/KitBento';
import LastUnits from '@/app/components/store/lastunits/LastUnits';
import ProductRail from '@/app/components/store/productrail/ProductRail';
import PromoBanner from '@/app/components/store/promobanner/PromoBanner';
import SectionHeading from '@/app/components/store/sectionheading/SectionHeading';
import ShopBySize from '@/app/components/store/shopbysize/ShopBySize';
import TechRail from '@/app/components/store/techrail/TechRail';
import VolumeDeal from '@/app/components/store/volumedeal/VolumeDeal';
import {SectionType} from '@/app/interfaces/enums';
import type {Metadata} from 'next';
import {Fragment, type ReactNode} from 'react';
import type {Category, Paginated, ProductCard as ProductCardData, Section} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildPageMetadata} from '@/lib/seo/metadata';
import styles from './page.module.css';

// El inicio es la página que más se comparte y la que Google muestra para la marca: título con las palabras
// que busca un taller (repuestos, llantas, aseo, por mayor) y canonical propio. absolute: sin el sufijo "| Surtiauto".
export const metadata: Metadata = {
    ...buildPageMetadata(
        'Repuestos, llantas y aseo automotriz al por mayor',
        'Repuestos, llantas, baterías y aseo automotriz con precio por volumen: desde 4 unidades pagas menos por cada una. Envíos a toda Colombia y pedido por WhatsApp.',
        '/',
    ),
    title: {absolute: 'Repuestos, llantas y aseo automotriz al por mayor | Surtiauto by Palermo'},
};

const CATALOG_PREVIEW_SIZE  = 8;   // dos filas completas de 4
const TECH_RAIL_MIN_ITEMS   = 4;   // con menos piezas el riel técnico no luce: no se muestra
const SHOWCASE_PRODUCTS     = 3;   // líneas del pedido de ejemplo de "Surte tu negocio"

// Si la API de secciones falla, el inicio igual muestra sus bloques propios en el orden de siempre
const FALLBACK_SECTION_TYPES = [SectionType.CATALOG, SectionType.TOP_ORDERED, SectionType.BULK_SHOWCASE, SectionType.CATEGORIES];

const buildFallbackSections = (): Section[] =>
    FALLBACK_SECTION_TYPES.map((sectionType, position) => ({
        id: `fallback-${sectionType}`, type: sectionType, title: '', subtitle: null, settings: null,
        startsAt: null, endsAt: null, sortOrder: position, isActive: true, products: [],
    }));

export default async function HomePage()
{
    const [categories, sections, featuredProducts, catalogPage, topOrderedProducts] = await Promise.all([
        apiGet<Category[]>('category', {tags: ['categories']}),
        apiGet<Section[]>('section', {tags: ['sections', 'products']}),
        apiGet<ProductCardData[]>('product/featured', {tags: ['products']}),
        apiGet<Paginated<ProductCardData>>(`product?limit=${CATALOG_PREVIEW_SIZE}&sort=recommended`, {tags: ['products']}),
        apiGet<ProductCardData[]>('product/top-ordered', {tags: ['products']}),
    ]);

    // El orden lo decide el panel (Secciones): la API ya las entrega ordenadas
    const homeSections     = sections ?? buildFallbackSections();
    const hasRailSections  = homeSections.some(section => section.type === SectionType.PRODUCT_RAIL);
    const showcaseProducts = [...(featuredProducts ?? []), ...(topOrderedProducts ?? [])]
        .filter((product, productIndex, allProducts) => product.priceTiers.length > 0 && allProducts.findIndex(candidate => candidate.id === product.id) === productIndex)
        .slice(0, SHOWCASE_PRODUCTS);

    const renderSection = (section: Section): ReactNode =>
    {
        switch (section.type)
        {
            case SectionType.PRODUCT_RAIL:
                return (
                    <div key={section.id} className={styles.container}>
                        <ProductRail id={`section-${section.id}`} title={section.title} badge={section.subtitle ?? undefined} products={section.products}/>
                    </div>
                );
            case SectionType.FLASH_SALE:   return <FlashSale key={section.id} section={section}/>;
            case SectionType.VOLUME_DEAL:  return <VolumeDeal key={section.id} section={section}/>;
            case SectionType.LAST_UNITS:   return <LastUnits key={section.id} section={section}/>;
            case SectionType.KIT:          return <KitBento key={section.id} section={section}/>;
            case SectionType.SHOP_BY_SIZE: return <ShopBySize key={section.id} section={section}/>;
            case SectionType.BANNER:       return <PromoBanner key={section.id} section={section}/>;

            case SectionType.CATALOG:
                return (
                    <section key={section.id} className={styles.catalog} aria-labelledby="catalog-title">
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
                );

            case SectionType.TOP_ORDERED:
                return (topOrderedProducts?.length ?? 0) >= TECH_RAIL_MIN_ITEMS ? <TechRail key={section.id} products={topOrderedProducts!}/> : null;

            case SectionType.BULK_SHOWCASE:
                return showcaseProducts.length === SHOWCASE_PRODUCTS ? <BulkShowcase key={section.id} products={showcaseProducts}/> : null;

            case SectionType.CATEGORIES:
                return (
                    <Fragment key={section.id}>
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
                    </Fragment>
                );
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.hero}>
                <nav aria-label="Categorías" className={styles.chips}>
                    <Chip label="Todo" href="/catalogo" isSelected/>
                    {(categories ?? []).map(category => <Chip key={category.id} label={category.name} href={`/categoria/${category.slug}`}/>)}
                </nav>

                <HomeBento/>

                {!hasRailSections && (
                    <ProductRail
                        id="volume-offers"
                        title="Ofertas por volumen"
                        badge="Precio baja con la cantidad"
                        products={featuredProducts ?? []}
                        link={{label: 'Ver todo', href: '/catalogo'}}
                    />
                )}
            </div>

            {homeSections.map(renderSection)}
        </div>
    );
}
