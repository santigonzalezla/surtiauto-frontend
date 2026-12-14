'use client';

import {useRef, useState} from 'react';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import AnimatedPrice from '@/app/components/ui/animatedprice/AnimatedPrice';
import Button from '@/app/components/ui/button/Button';
import QuantityStepper from '@/app/components/ui/quantitystepper/QuantityStepper';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {useCart} from '@/context/CartContext';
import {useScrollProgress} from '@/hooks/useScrollProgress';
import {formatCOP} from '@/lib/format';
import {flyToCart} from '@/lib/motion.util';
import {notifyEvent} from '@/lib/notify';
import {buildPriceTierRanges, calculatePriceTierState, findActiveRangeIndex} from '@/lib/price-tier.util';
import styles from './bulkshowcase.module.css';

interface BulkShowcaseProps
{
    products: ProductCard[];   // tres productos con escalas
}

// Cantidad de arranque de cada línea del ejemplo: una entre escalas, una en la mejor y una suelta
const pickStartQuantity = (product: ProductCard, lineIndex: number): number =>
{
    const priceTierRanges = buildPriceTierRanges(product.basePrice, product.priceTiers);
    const startByLine     = [
        (priceTierRanges[1]?.minQuantity ?? 1) + 1,
        priceTierRanges.at(-1)?.minQuantity ?? 1,
        2,
    ];
    return Math.min(startByLine[lineIndex] ?? 1, Math.max(product.stock, 1));
};

const describeLineHint = (product: ProductCard, quantity: number): string | null =>
{
    const {nextTier, missingForNext} = calculatePriceTierState(product.basePrice, product.priceTiers, quantity);
    if (nextTier) return `Agrega ${missingForNext} más y paga ${formatCOP(nextTier.unitPrice)} c/u`;
    return product.priceTiers.length ? 'Mejor precio desbloqueado' : null;
};

// Surte tu negocio · container scroll (Figma 39:3142): un pedido de ejemplo dentro de una pantalla
// que llega inclinada y se endereza con el scroll. Las cantidades se pueden cambiar de verdad.
const BulkShowcase = ({products}: BulkShowcaseProps) =>
{
    const deviceRef                 = useRef<HTMLDivElement>(null);
    const [quantities, setQuantities] = useState(() => products.map(pickStartQuantity));
    const {addProduct, openDrawer}  = useCart();
    useScrollProgress(deviceRef);

    const orderLines = products.map((product, lineIndex) =>
    {
        const quantity        = quantities[lineIndex] ?? 1;
        const priceTierState  = calculatePriceTierState(product.basePrice, product.priceTiers, quantity);
        const priceTierRanges = buildPriceTierRanges(product.basePrice, product.priceTiers);
        const activeRange     = priceTierRanges[findActiveRangeIndex(priceTierRanges, quantity)];
        return {product, quantity, priceTierState, rangeLabel: activeRange?.label, baseTotal: product.basePrice * quantity};
    });

    const subtotal       = orderLines.reduce((runningTotal, orderLine) => runningTotal + orderLine.baseTotal, 0);
    const estimatedTotal = orderLines.reduce((runningTotal, orderLine) => runningTotal + orderLine.priceTierState.total, 0);
    const volumeSavings  = subtotal - estimatedTotal;

    const changeQuantity = (lineIndex: number, quantity: number) =>
        setQuantities(currentQuantities => currentQuantities.map((currentQuantity, index) => index === lineIndex ? quantity : currentQuantity));

    const handleTakeOrder = () =>
    {
        orderLines.forEach(orderLine => addProduct(orderLine.product, orderLine.quantity));
        flyToCart(deviceRef.current?.querySelector<HTMLElement>('img'));
        notifyEvent({
            title:   'Pedido de ejemplo en tu carrito',
            message: `${orderLines.length} productos · ${formatCOP(estimatedTotal)} estimado`,
            action:  {label: 'Ver carrito', onClick: openDrawer},
        });
    };

    return (
        <section className={styles.bulkShowcase} aria-labelledby="bulk-showcase-title">
            <div className={styles.intro}>
                <span className={styles.badge}>Para negocios</span>
                <h2 id="bulk-showcase-title" className={styles.title}>
                    Compra 1 o compra 100.
                    <em>El precio baja solo.</em>
                </h2>
                <p className={styles.subtitle}>Arma tu pedido con la cantidad que necesites: cada escala desbloquea un mejor precio por unidad.</p>
            </div>

            <div className={styles.stage}>
                <div ref={deviceRef} className={styles.device}>
                    <div className={styles.screen}>
                        <div className={styles.order}>
                            <h3 className={styles.orderTitle}>Tu pedido · {orderLines.length} productos</h3>
                            <ul className={styles.lines}>
                                {orderLines.map(({product, quantity, priceTierState, rangeLabel, baseTotal}, lineIndex) =>
                                {
                                    const lineHint = describeLineHint(product, quantity);
                                    return (
                                        <li key={product.id} className={styles.line}>
                                            <span className={styles.lineMedia}><ProductImage src={product.mainImage?.url} alt="" sizes="64px"/></span>
                                            <div className={styles.lineInfo}>
                                                <p className={styles.lineName}>{product.name}</p>
                                                {rangeLabel && <p className={styles.lineTier}>Escala {rangeLabel} · {formatCOP(priceTierState.unitPrice)} c/u</p>}
                                                {lineHint && <p className={styles.lineHint}>{lineHint}</p>}
                                            </div>
                                            <div className={styles.lineQuantity}>
                                                <QuantityStepper quantity={quantity} maxQuantity={Math.max(product.stock, quantity)} onChange={nextQuantity => changeQuantity(lineIndex, nextQuantity)} label={product.name}/>
                                            </div>
                                            <p className={styles.lineTotals}>
                                                {baseTotal > priceTierState.total && <s>{formatCOP(baseTotal)}</s>}
                                                <AnimatedPrice className={styles.lineTotal} amount={priceTierState.total}/>
                                            </p>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <aside className={styles.summary} aria-label="Resumen del pedido de ejemplo">
                            <h3 className={styles.summaryTitle}>Resumen</h3>
                            <dl className={styles.summaryRows}>
                                <div><dt>Subtotal</dt><dd>{formatCOP(subtotal)}</dd></div>
                                <div><dt>Ahorro por volumen</dt><dd className={styles.savings}>−<AnimatedPrice amount={volumeSavings}/></dd></div>
                                <div><dt>Envío</dt><dd>Por calcular</dd></div>
                                <div className={styles.totalRow}><dt>Total estimado</dt><dd><AnimatedPrice amount={estimatedTotal}/></dd></div>
                            </dl>
                            <Button variant="dark" size="large" onClick={handleTakeOrder} isFullWidth>Llevar este pedido al carrito</Button>
                            <p className={styles.summaryNote}>Desde el carrito lo envías al chat de ventas por WhatsApp. Pagos en línea muy pronto.</p>
                        </aside>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BulkShowcase;
