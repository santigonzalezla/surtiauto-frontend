import Link from 'next/link';
import AddToCart from '@/app/components/product/addtocart/AddToCart';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import Badge from '@/app/components/ui/badge/Badge';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {formatCOP} from '@/lib/format';
import {buildPriceTierRanges, calculateDiscountPercent, findBestTier} from '@/lib/price-tier.util';
import styles from './productrow.module.css';

interface ProductRowProps
{
    product:    ProductCard;
    isPreload?: boolean;
}

// Fila de la vista en lista (Figma ProductRow): todas las escalas a la vista, la mayor resaltada
const ProductRow = ({product, isPreload = false}: ProductRowProps) =>
{
    const bestTier        = findBestTier(product.priceTiers);
    const discountPercent = bestTier ? calculateDiscountPercent(product.basePrice, bestTier.unitPrice) : 0;
    const tierRanges      = buildPriceTierRanges(product.basePrice, product.priceTiers);
    const productUrl      = `/producto/${product.slug}`;

    return (
        <article className={styles.row}>
            <Link href={productUrl} className={styles.media} tabIndex={-1} aria-hidden="true">
                <ProductImage src={product.mainImage?.url} alt={product.mainImage?.alt ?? product.name} sizes="180px" isPreload={isPreload}/>
                {bestTier && discountPercent > 0 && <Badge className={styles.discount}>−{discountPercent}% x{bestTier.minQuantity}</Badge>}
            </Link>

            <div className={styles.info}>
                <p className={styles.brand}>{product.brand} · {product.category.name}</p>
                <h3 className={styles.name}>
                    <Link href={productUrl}>{product.name}</Link>
                </h3>
                <span className={styles.spec}>{product.sku}</span>
                {product.shortDescription && <p className={styles.description}>{product.shortDescription}</p>}

                {tierRanges.length > 0 && (
                    <ul className={styles.tiers} aria-label="Precio por unidad según la cantidad">
                        {tierRanges.map(tierRange => (
                            <li key={tierRange.label} className={styles.tier} data-best={tierRange.isBest}>
                                <span className={styles.tierLabel}>{tierRange.label}</span>
                                <span className={styles.tierPrice}>{formatCOP(tierRange.unitPrice)}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className={styles.purchase}>
                {product.compareAtPrice && <s className={styles.comparePrice}>{formatCOP(product.compareAtPrice)}</s>}
                <p className={styles.price}>{formatCOP(product.basePrice)}</p>
                {bestTier && <p className={styles.unitHint}>c/u · desde {formatCOP(bestTier.unitPrice)} por {bestTier.minQuantity}+</p>}
                <AddToCart product={product}/>
            </div>
        </article>
    );
};

export default ProductRow;
