import Link from 'next/link';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import Badge from '@/app/components/ui/badge/Badge';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {formatCompactCOP, formatCOP} from '@/lib/format';
import {findBestTier} from '@/lib/price-tier.util';
import styles from './productmini.module.css';

// Tarjeta compacta para rieles horizontales, con la escala más atractiva en la etiqueta
const ProductMini = ({product}: {product: ProductCard}) =>
{
    const bestTier = findBestTier(product.priceTiers);

    return (
        <Link href={`/producto/${product.slug}`} className={styles.card}>
            <span className={styles.media}>
                <ProductImage src={product.mainImage?.url} alt={product.mainImage?.alt ?? product.name} sizes="236px"/>
            </span>
            <span className={styles.text}>
                <span className={styles.name}>{product.name}</span>
                <span className={styles.priceRow}>
                    <span className={styles.price}>{formatCOP(product.basePrice)}</span>
                    {bestTier && <Badge size="small">{bestTier.minQuantity}+ {formatCompactCOP(bestTier.unitPrice)}</Badge>}
                </span>
            </span>
        </Link>
    );
};

export default ProductMini;
