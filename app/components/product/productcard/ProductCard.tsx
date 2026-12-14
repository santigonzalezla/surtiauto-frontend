import Link from 'next/link';
import AddToCart from '@/app/components/product/addtocart/AddToCart';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import Badge from '@/app/components/ui/badge/Badge';
import type {ProductCard as ProductCardData} from '@/app/interfaces/interfaces';
import {formatCOP} from '@/lib/format';
import {calculateDiscountPercent, findBestTier} from '@/lib/price-tier.util';
import styles from './productcard.module.css';

interface ProductCardProps
{
    product:     ProductCardData;
    isPreload?:  boolean;
    badgeLabel?: string;   // reemplaza el descuento por escala ("−24%" en la oferta relámpago, "Últimas")
    hint?:       string;   // reemplaza la pista de escala ("Precio relámpago · máx. 8 por pedido")
}

// Tarjeta de la grilla (Figma ProductCard): agregar rápido con cantidad y el "desde" de la mejor escala
const ProductCard = ({product, isPreload = false, badgeLabel, hint}: ProductCardProps) =>
{
    const bestTier        = findBestTier(product.priceTiers);
    const discountPercent = bestTier ? calculateDiscountPercent(product.basePrice, bestTier.unitPrice) : 0;
    const productUrl      = `/producto/${product.slug}`;
    const tierBadge       = bestTier && discountPercent > 0 ? `−${discountPercent}% x${bestTier.minQuantity}` : null;
    const badgeText       = badgeLabel ?? tierBadge;
    const hintText        = hint ?? (bestTier ? `Desde ${formatCOP(bestTier.unitPrice)} c/u comprando ${bestTier.minQuantity}+` : null);

    return (
        <article className={styles.card}>
            <Link href={productUrl} className={styles.media} tabIndex={-1} aria-hidden="true">
                <ProductImage src={product.mainImage?.url} alt={product.mainImage?.alt ?? product.name} sizes="(max-width: 768px) 50vw, 310px" isPreload={isPreload}/>
                <span className={styles.badges}>
                    {badgeText && <Badge>{badgeText}</Badge>}
                    <Badge tone="glass">{product.brand}</Badge>
                </span>
                <span className={styles.specPill}>{product.sku}</span>
            </Link>

            <div className={styles.info}>
                <p className={styles.brand}>{product.category.name}</p>
                <div className={styles.titleRow}>
                    <h3 className={styles.name}>
                        <Link href={productUrl}>{product.name}</Link>
                    </h3>
                    <p className={styles.price}>
                        {product.compareAtPrice && <s className={styles.comparePrice}>{formatCOP(product.compareAtPrice)}</s>}
                        <span className={styles.currentPrice}>{formatCOP(product.basePrice)}</span>
                    </p>
                </div>
                {product.shortDescription && <p className={styles.description}>{product.shortDescription}</p>}
            </div>

            {hintText && (
                <p className={styles.tierHint}>
                    <span className={styles.dot} aria-hidden="true"/>
                    {hintText}
                </p>
            )}

            <AddToCart product={product}/>
        </article>
    );
};

export default ProductCard;
