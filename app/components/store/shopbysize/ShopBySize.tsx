import Link from 'next/link';
import {ArrowUpRight, Ruler} from 'lucide-react';
import Overline from '@/app/components/store/overline/Overline';
import type {Paginated, ProductCard, Section} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildTireSizeApiFilter, buildTireSizeHref, parseTireSize, readTextListSetting, readTextSetting, type TireSize} from '@/lib/home-sections.util';
import styles from './shopbysize.module.css';

const DEFAULT_CATEGORY_SLUG = 'llantas';

interface TireSizeOption
{
    tireSize:     TireSize;
    productCount: number;
}

// Cuántos productos publicados tienen la medida (ancho, perfil y rin)
const fetchTireSizeCount = async (categorySlug: string, tireSize: TireSize): Promise<TireSizeOption> =>
{
    const productPage = await apiGet<Paginated<ProductCard>>(
        `product?category=${categorySlug}&attributes=${encodeURIComponent(buildTireSizeApiFilter(tireSize))}&limit=1`,
        {tags: ['products']},
    );
    return {tireSize, productCount: productPage?.total ?? 0};
};

// Compra por medida (Figma 39:3309). Ajustes: sizes ("205/55 R16"...) y categorySlug (por defecto llantas).
// Solo se muestran las medidas que tienen productos; sin ninguna, el bloque no aparece.
const ShopBySize = async ({section}: {section: Section}) =>
{
    const titleId      = `section-${section.id}`;
    const categorySlug = readTextSetting(section, 'categorySlug') ?? DEFAULT_CATEGORY_SLUG;
    const tireSizes    = readTextListSetting(section, 'sizes').map(parseTireSize).filter(tireSize => tireSize !== null);

    const sizeOptions  = (await Promise.all(tireSizes.map(tireSize => fetchTireSizeCount(categorySlug, tireSize))))
        .filter(sizeOption => sizeOption.productCount > 0);
    if (!sizeOptions.length) return null;

    return (
        <section className={styles.shopBySize} aria-labelledby={titleId}>
            <div className={styles.band}>
                <div className={styles.intro}>
                    <Overline tone="muted" icon={<Ruler/>}>Compra por medida</Overline>
                    <h2 id={titleId} className={styles.title}>{section.title}</h2>
                    {section.subtitle && <p className={styles.subtitle}>{section.subtitle}</p>}
                </div>

                <ul className={styles.sizes}>
                    {sizeOptions.map(({tireSize, productCount}) => (
                        <li key={tireSize.label}>
                            <Link href={buildTireSizeHref(categorySlug, tireSize)} className={styles.size}>
                                <span className={styles.sizeLabel}>{tireSize.label}</span>
                                <span className={styles.sizeCount}>{productCount === 1 ? '1 producto' : `${productCount} productos`}</span>
                            </Link>
                        </li>
                    ))}
                    <li>
                        <Link href={`/categoria/${categorySlug}`} className={styles.otherSize}>
                            Otra medida
                            <ArrowUpRight aria-hidden="true"/>
                        </Link>
                    </li>
                </ul>
            </div>
        </section>
    );
};

export default ShopBySize;
