'use client';

import {useEffect, useState} from 'react';
import {ShoppingBag} from 'lucide-react';
import TierPricing from '@/app/components/product/tierpricing/TierPricing';
import AnimatedPrice from '@/app/components/ui/animatedprice/AnimatedPrice';
import Button from '@/app/components/ui/button/Button';
import QuantityStepper from '@/app/components/ui/quantitystepper/QuantityStepper';
import {WhatsApp} from '@/app/components/svg';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {useCart} from '@/context/CartContext';
import {useStoreSettings} from '@/context/StoreSettingsContext';
import {trackViewItem} from '@/lib/analytics/track';
import {usePriceTier} from '@/hooks/usePriceTier';
import {formatCOP} from '@/lib/format';
import {flyToCart} from '@/lib/motion.util';
import {notifyEvent} from '@/lib/notify';
import {buildPriceTierRanges, findActiveRangeIndex} from '@/lib/price-tier.util';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import styles from './productpurchase.module.css';

interface ProductPurchaseProps
{
    product: ProductCard;
}

// Isla cliente de la ficha: precio según la cantidad, escalas y agregar al carrito.
// El precio inicial (1 unidad) ya viene en el HTML del servidor; aquí solo reacciona a la cantidad.
// En móvil la fila de compra queda fija abajo (Figma PDP Mobile).
const ProductPurchase = ({product}: ProductPurchaseProps) =>
{
    const [quantity, setQuantity]  = useState(1);
    const {addProduct, openDrawer} = useCart();
    const {whatsapp}               = useStoreSettings();
    const priceTierState           = usePriceTier(product.basePrice, product.priceTiers, quantity);

    // La ficha es un server component: la vista del producto se cuenta desde aquí, una vez por producto
    useEffect(() => { trackViewItem(product); }, [product]);

    const priceTierRanges = buildPriceTierRanges(product.basePrice, product.priceTiers);
    const activeRange     = priceTierRanges[findActiveRangeIndex(priceTierRanges, quantity)];
    // Tachado: el precio de 1 unidad si ya aplica una escala; si no, el precio "antes" del producto
    const strikePrice     = priceTierState.activeTier ? product.basePrice : product.compareAtPrice;

    const selectQuantity = (requestedQuantity: number) => setQuantity(Math.min(Math.max(1, requestedQuantity), product.stock));

    const handleAdd = () =>
    {
        addProduct(product, quantity);
        flyToCart(document.querySelector<HTMLElement>('[data-fly-source] img'));
        notifyEvent({
            title:   'Agregado al carrito',
            message: `${quantity} × ${product.name} · ${formatCOP(priceTierState.unitPrice)} c/u`,
            image:   product.mainImage?.url,
            action:  {label: 'Ver carrito', onClick: openDrawer},
        });
    };

    return (
        <div className={styles.purchase}>
            <p className={styles.price}>
                <AnimatedPrice className={styles.currentPrice} amount={priceTierState.unitPrice}/>
                <span className={styles.priceNotes}>
                    {strikePrice && strikePrice > priceTierState.unitPrice && <s>{formatCOP(strikePrice)}</s>}
                    <span>c/u{quantity > 1 && ` · llevas ${quantity}`} · IVA incl.</span>
                </span>
            </p>

            <TierPricing
                basePrice={product.basePrice}
                priceTiers={product.priceTiers}
                quantity={quantity}
                maxQuantity={product.isInStock ? product.stock : 0}
                onSelectQuantity={selectQuantity}
            />

            {product.isInStock
                ? (
                    <div className={styles.buyBar} data-sticky-purchase="">
                        <p className={styles.barSummary}>
                            <span>{quantity} u{activeRange && ` · escala ${activeRange.label.replace(' u', '')}`}</span>
                            {priceTierState.savings > 0 && <strong>Ahorras {formatCOP(priceTierState.savings)}</strong>}
                        </p>
                        <div className={styles.buyRow}>
                            <QuantityStepper quantity={quantity} maxQuantity={product.stock} onChange={setQuantity} label={product.name}/>
                            <Button size="large" onClick={handleAdd} icon={<ShoppingBag/>} isFullWidth>
                                <span className={styles.longLabel}>Agregar {quantity} al carrito · </span>
                                <span className={styles.shortLabel}>Agregar · </span>
                                {formatCOP(priceTierState.total)}
                            </Button>
                        </div>
                    </div>
                )
                : (
                    <div className={styles.soldOut}>
                        <p>Agotado por ahora. Escríbenos y te avisamos cuando llegue o te lo conseguimos.</p>
                        <Button variant="whatsapp" size="large" href={buildWhatsAppLink(whatsapp.number, `Hola, me interesa ${product.name} (${product.sku}), que aparece agotado. ¿Cuándo llega?`)} isExternal icon={<WhatsApp/>} isFullWidth>
                            Avísame cuando llegue
                        </Button>
                    </div>
                )}
        </div>
    );
};

export default ProductPurchase;
