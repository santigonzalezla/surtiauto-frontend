'use client';

import Link from 'next/link';
import {X} from 'lucide-react';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import QuantityStepper from '@/app/components/ui/quantitystepper/QuantityStepper';
import {useCart} from '@/context/CartContext';
import type {CartLineView} from '@/lib/cart.util';
import {formatCOP} from '@/lib/format';
import styles from './cartline.module.css';

interface CartLineProps
{
    cartLineView: CartLineView;
    layout:       'card' | 'row';   // card: drawer y móvil · row: tabla de la página
    onNavigate?:  () => void;       // cierra el drawer al ir a la ficha
}

const describeTierHint = ({cartItem, nextTier, hasTiers}: CartLineView): string | null =>
{
    if (nextTier && nextTier.minQuantity <= cartItem.stock)
        return `Agrega ${nextTier.minQuantity - cartItem.quantity} más y paga ${formatCOP(nextTier.unitPrice)} c/u`;
    return hasTiers && !nextTier ? 'Mejor precio desbloqueado' : null;
};

// Línea del carrito (Figma CartItem): escala activa, cuánto falta para la siguiente y el total con ahorro
const CartLine = ({cartLineView, layout, onNavigate}: CartLineProps) =>
{
    const {updateQuantity, removeProduct} = useCart();
    const {cartItem, unitPrice, lineTotal, baseTotal, rangeLabel} = cartLineView;
    const productUrl = `/producto/${cartItem.slug}`;
    const tierHint   = describeTierHint(cartLineView);

    return (
        <article className={styles.line} data-layout={layout}>
            <Link href={productUrl} className={styles.media} tabIndex={-1} aria-hidden="true" onClick={onNavigate}>
                <ProductImage src={cartItem.imageUrl ?? undefined} alt="" sizes="80px"/>
            </Link>

            <div className={styles.info}>
                <h3 className={styles.name}><Link href={productUrl} onClick={onNavigate}>{cartItem.name}</Link></h3>
                {rangeLabel
                    ? <p className={styles.tierBadge}>Escala {rangeLabel} · {formatCOP(unitPrice)} c/u</p>
                    : <p className={styles.unitPrice}>{formatCOP(unitPrice)} c/u</p>}
                {tierHint && <p className={styles.tierHint}>{tierHint}</p>}
            </div>

            <div className={styles.quantity}>
                <QuantityStepper quantity={cartItem.quantity} maxQuantity={cartItem.stock} onChange={quantity => updateQuantity(cartItem.productId, quantity)} label={cartItem.name}/>
            </div>

            <p className={styles.totals}>
                {baseTotal > lineTotal && <s className={styles.baseTotal}>{formatCOP(baseTotal)}</s>}
                <span className={styles.lineTotal}>{formatCOP(lineTotal)}</span>
            </p>

            <button type="button" className={styles.remove} onClick={() => removeProduct(cartItem.productId)} aria-label={`Quitar ${cartItem.name} del carrito`}>
                <X aria-hidden="true"/>
            </button>
        </article>
    );
};

export default CartLine;
