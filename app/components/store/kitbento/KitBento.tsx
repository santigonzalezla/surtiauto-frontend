import Link from 'next/link';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import Overline from '@/app/components/store/overline/Overline';
import QuickAdd from '@/app/components/store/quickadd/QuickAdd';
import SectionHeading from '@/app/components/store/sectionheading/SectionHeading';
import Badge from '@/app/components/ui/badge/Badge';
import type {ProductCard, Section} from '@/app/interfaces/interfaces';
import {formatCOP} from '@/lib/format';
import {readLinkSetting, splitKitIncludes} from '@/lib/home-sections.util';
import styles from './kitbento.module.css';

const SMALL_KITS = 2;

// Ahorro del kit frente a comprar todo por separado (el precio "antes" del producto)
const calculateKitSavings = (kit: ProductCard): number =>
    kit.compareAtPrice && kit.compareAtPrice > kit.basePrice ? kit.compareAtPrice - kit.basePrice : 0;

const KitPrice = ({kit}: {kit: ProductCard}) =>
(
    <p className={styles.price}>
        <span className={styles.currentPrice}>{formatCOP(kit.basePrice)}</span>
        {kit.compareAtPrice && kit.compareAtPrice > kit.basePrice && <s className={styles.comparePrice}>{formatCOP(kit.compareAtPrice)}</s>}
    </p>
);

// Kits y combos (Figma 39:3261): un kit grande en navy con lo que incluye y dos kits pequeños.
// Cada kit es un producto; lo que incluye va en su descripción corta separado por " · ".
const KitBento = ({section}: {section: Section}) =>
{
    const titleId                    = `section-${section.id}`;
    const [featuredKit, ...otherKits] = section.products;
    if (!featuredKit) return null;

    const featuredSavings = calculateKitSavings(featuredKit);

    return (
        <section className={styles.kits} aria-labelledby={titleId}>
            <div className={styles.heading}>
                <Overline tone="muted">Kits y combos</Overline>
                <SectionHeading id={titleId} title={section.title} link={readLinkSetting(section, 'link')}/>
            </div>

            <div className={styles.bento}>
                <article className={styles.featured} data-fly-scope="">
                    <div className={styles.featuredInfo}>
                        {featuredSavings > 0 && <Badge>Ahorras {formatCOP(featuredSavings)}</Badge>}
                        <h3 className={styles.featuredName}>
                            <Link href={`/producto/${featuredKit.slug}`}>{featuredKit.name}</Link>
                        </h3>
                        <ul className={styles.includes}>
                            {splitKitIncludes(featuredKit.shortDescription).map(includedItem => <li key={includedItem}>{includedItem}</li>)}
                        </ul>
                        <div className={styles.featuredBuy}>
                            <KitPrice kit={featuredKit}/>
                            <QuickAdd product={featuredKit} label="Agregar kit al carrito" size="large"/>
                        </div>
                    </div>
                    <Link href={`/producto/${featuredKit.slug}`} className={styles.featuredMedia} tabIndex={-1} aria-hidden="true">
                        <ProductImage src={featuredKit.mainImage?.url} alt="" sizes="(max-width: 768px) 100vw, 300px"/>
                    </Link>
                </article>

                {otherKits.slice(0, SMALL_KITS).map(kit =>
                {
                    const kitSavings = calculateKitSavings(kit);
                    return (
                        <Link key={kit.id} href={`/producto/${kit.slug}`} className={styles.small}>
                            <span className={styles.smallMedia}>
                                <ProductImage src={kit.mainImage?.url} alt="" sizes="150px"/>
                            </span>
                            <span className={styles.smallInfo}>
                                {kitSavings > 0 && <Badge tone="neutral">Ahorras {formatCOP(kitSavings)}</Badge>}
                                <span className={styles.smallName}>{kit.name}</span>
                                <span className={styles.smallIncludes}>{splitKitIncludes(kit.shortDescription).join(' · ')}</span>
                                <KitPrice kit={kit}/>
                            </span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
};

export default KitBento;
